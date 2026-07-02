import asyncio
import logging
import time

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage

from src.agents.state import AgentState, add_error, add_latency, append_agent_path
from src.services.db_service import DBService
from src.services.llm import get_llm

logger = logging.getLogger("ReviewMind-Issue-Agent")


_ASPECT_CLUSTER_KEYWORDS = {
    "Service.Staff": ("nhân viên", "lễ tân", "phục vụ", "staff", "service", "front desk", "check-in"),
    "Room.Amenities": ("phòng", "buồng", "room", "giường", "điều hòa", "nội thất", "ồn"),
    "Cleanliness.Security": ("vệ sinh", "sạch", "bẩn", "clean", "dirt", "grime"),
    "Food.Beverage": ("đồ ăn", "bữa sáng", "buffet", "food", "breakfast", "restaurant"),
    "CheckIn.CheckOut": ("check-in", "check-out", "nhận phòng", "trả phòng", "lễ tân"),
    "Facilities.Activities": ("cơ sở vật chất", "tiện ích", "facility", "pool", "gym"),
    "Location.Transportation": ("vị trí", "location", "di chuyển", "transport"),
    "Value": ("giá", "value", "đắt", "rẻ", "price"),
}


def _cluster_matches_aspect(cluster: dict, aspect: str | None) -> bool:
    if not aspect:
        return True
    text = " ".join(
        str(cluster.get(key) or "")
        for key in ("cluster_name", "cluster_summary", "severity_level")
    ).lower()
    return any(keyword in text for keyword in _ASPECT_CLUSTER_KEYWORDS.get(aspect, ()))


def _action_plan(aspect: str | None) -> tuple[list[str], str]:
    if aspect == "Service.Staff":
        return ([
            "Trong 24 giờ: rà soát các ca trực/lễ tân bị phản ánh và họp chấn chỉnh cách giao tiếp, check-in và xử lý khiếu nại.",
            "Trong 48 giờ: coaching theo tình huống thật, kiểm tra ngẫu nhiên hội thoại phục vụ và theo dõi lại review mới.",
        ], "Front Office phối hợp Nhân sự và Guest Relations")
    if aspect in ("Room.Amenities", "Cleanliness.Security"):
        return ([
            "Trong 24 giờ: kiểm tra các phòng bị phản ánh, đối chiếu checklist vệ sinh và niêm phong thiết bị hỏng để xử lý ngay.",
            "Trong 48 giờ: nghiệm thu lại bởi giám sát tầng, lập lịch bảo trì và kiểm tra chéo trước khi giao phòng.",
        ], "Housekeeping phối hợp Kỹ thuật và Front Office")
    if aspect == "Food.Beverage":
        return ([
            "Trong 24 giờ: kiểm tra nhiệt độ, chất lượng món và quy trình bổ sung buffet theo từng ca.",
            "Trong 48 giờ: điều chỉnh checklist bếp/nhà hàng và đánh giá lại phản hồi sau phục vụ.",
        ], "F&B phối hợp Bếp và Quality Control")
    return ([
        "Trong 24 giờ: xác minh các phản ánh có mức độ nghiêm trọng cao và phân công người chịu trách nhiệm.",
        "Trong 48 giờ: hoàn tất hành động khắc phục, kiểm tra chéo và theo dõi review mới để đo hiệu quả.",
    ], "Quản lý vận hành phối hợp bộ phận liên quan")


def _grounded_fallback_answer(
    intent: str,
    aspect: str | None,
    clusters: list[dict],
    reviews: list[dict],
) -> str:
    """Return a useful DB-grounded answer when the optional LLM is slow/unavailable."""
    actions, owner = _action_plan(aspect)
    aspect_labels = {
        "Service.Staff": "dịch vụ nhân viên",
        "Room.Amenities": "phòng ở và tiện nghi",
        "Cleanliness.Security": "vệ sinh và an toàn",
        "Food.Beverage": "ẩm thực",
        "CheckIn.CheckOut": "check-in/check-out",
    }
    focus = aspect_labels.get(aspect, "các vấn đề vận hành nổi bật")
    lines = [f"### Khuyến nghị cải thiện {focus}"]

    if clusters:
        lines.append("\nDữ liệu cụm vấn đề liên quan:")
        for index, cluster in enumerate(clusters[:3], 1):
            lines.append(
                f"{index}. **{cluster.get('cluster_name', 'Vấn đề vận hành')}** — "
                f"{cluster.get('review_count', 0)} phản ánh, mức độ "
                f"{cluster.get('severity_level') or 'chưa phân loại'}, "
                f"điểm ưu tiên {cluster.get('priority_score') or 0}."
            )

    if reviews:
        lines.append("\nBằng chứng review tiêu biểu:")
        for review in reviews[:3]:
            quote = str(review.get("review_text") or "").strip().replace("\n", " ")[:220]
            lines.append(
                f"- [ID: {review.get('review_id')} | Platform: {review.get('platform')} | "
                f"Rating: {review.get('rating')}/10 | Ngày: {review.get('review_date')}] \"{quote}\""
            )

    lines.append("\nHành động ưu tiên:")
    lines.extend(f"- {action}" for action in actions)
    lines.append(f"\nBộ phận phụ trách: **{owner}**.")
    if not clusters and not reviews:
        return "Hiện tại chưa ghi nhận cụm lỗi hay review phù hợp với khía cạnh được hỏi."
    return "\n".join(lines)


async def issue_agent(state: AgentState) -> dict:
    """Issue Agent: analyzes hotel issues and priorities.

    Handles intents:
    - HOTEL_ISSUES
    - ACTION_RECOMMENDATION
    """
    start_time = time.perf_counter()
    agent_name = "issue_agent"

    if state.get("blocked"):
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        return {
            "agent_path": new_path,
            "latency": new_latency
        }

    hotel_id = state.get("hotel_id")
    intent = state.get("intent", "HOTEL_ISSUES")
    messages = state.get("messages", [])
    query = state.get("query", "") or state.get("raw_query", "")
    filters = state.get("filters", {}) or {}
    aspect = filters.get("aspect")

    logger.info(f"Multi-Agent [Issue Agent]: Processing issues for intent: {intent}")

    try:
        # 1. Verify hotel_id
        if not hotel_id:
            ans = "Cảnh báo: Không xác định được mã khách sạn (hotel_id) để phân tích cụm lỗi."
            latency_ms = (time.perf_counter() - start_time) * 1000
            new_path = append_agent_path(state, agent_name)
            new_latency = add_latency(state, agent_name, latency_ms)
            return {
                "draft_answer": ans,
                "response": ans,
                "final_answer": ans,
                "issues": [],
                "evidence": [],
                "agent_path": new_path,
                "latency": new_latency
            }

        # 2. Get issue clusters from DB
        raw_clusters = await asyncio.to_thread(DBService.get_issue_clusters, hotel_id)
        matching_clusters = [c for c in raw_clusters if _cluster_matches_aspect(c, aspect)]
        # Fallback: if aspect filter yields zero matches but raw_clusters exist,
        # return ALL clusters so the user still gets useful data.
        if aspect and not matching_clusters and raw_clusters:
            logger.info(f"No clusters matched aspect '{aspect}', falling back to all {len(raw_clusters)} clusters.")
            selected_clusters = raw_clusters
        elif aspect:
            selected_clusters = matching_clusters
        else:
            selected_clusters = raw_clusters

        # 3. Fetch review evidence for the requested aspect. Always retrieve
        # some reviews to make sure we have actual quote evidence in state/context.
        negative_reviews = await asyncio.to_thread(
            DBService.hybrid_retrieval,
            hotel_id=hotel_id,
            query_text=query or "phàn nàn chê lỗi dịch vụ tệ kém thất vọng hỏng",
            aspect=aspect,
            rating_threshold=6.5,
            limit=5,
            user_hotel_id=hotel_id
        )

        # 4. Formulate grounded context for LLM
        context_parts = []
        if selected_clusters:
            context_parts.append("### CÁC CỤM LỖI PHÂN TÍCH TRONG DATABASE:")
            for idx, c in enumerate(selected_clusters[:5]):
                context_parts.append(
                    f"{idx+1}. Cụm: {c['cluster_name']} | Tần suất: {c['review_count']} lần | "
                    f"Độ nghiêm trọng: {c['severity_level']} | Điểm ưu tiên: {c['priority_score']}\n"
                    f"   Tóm tắt: {c['cluster_summary']}"
                )
        if negative_reviews:
            context_parts.append("### TOP ĐÁNH GIÁ TIÊU CỰC CỦA KHÁCH SẠN:")
            for idx, r in enumerate(negative_reviews):
                context_parts.append(
                    f"{idx+1}. [ID: {r.get('review_id')} | Rating: {r.get('rating')}/10 | Platform: {r.get('platform')} | Ngày: {r.get('review_date')}]\n"
                    f"   \"{r.get('review_text')}\""
                )
        if not selected_clusters and not negative_reviews:
            context_parts.append("Hệ thống chưa ghi nhận đánh giá tiêu cực hoặc cụm lỗi nào cho khách sạn này.")

        grounded_context = "\n".join(context_parts)

        # 5. Build structured issues list for the state
        issues_state = []
        evidence_mapped = []

        if selected_clusters:
            actions, owner = _action_plan(aspect)
            for c in selected_clusters[:3]:
                issues_state.append({
                    "issue_name": c["cluster_name"],
                    "severity": c["severity_level"],
                    "priority_score": float(c["priority_score"]) if c["priority_score"] else 0.0,
                    "frequency": int(c["review_count"]) if c["review_count"] else 0,
                    "evidence_review_ids": [],
                    "recommended_actions": actions,
                    "owner_department": owner
                })
                evidence_mapped.append({
                    "type": "issue",
                    "quote": f"Cụm lỗi: {c['cluster_name']} | Tần suất: {c['review_count']} | Điểm ưu tiên: {c['priority_score']}",
                    "source_table": "issue_clusters"
                })
        elif negative_reviews:
            # Create a virtual cluster from negative reviews
            issues_state.append({
                "issue_name": "Phản ánh chất lượng dịch vụ vận hành",
                "severity": "medium",
                "priority_score": 7.0,
                "frequency": len(negative_reviews),
                "evidence_review_ids": [str(r.get("review_id")) for r in negative_reviews],
                "recommended_actions": [
                    "Rà soát quy trình check-in/lễ tân và thái độ phục vụ khách hàng.",
                    "Kiểm tra tình trạng vệ sinh và trang thiết bị phòng.",
                    "Xử lý trực tiếp các khiếu nại chưa hoàn tất."
                ],
                "owner_department": "Guest Relations / Operations"
            })
            for r in negative_reviews[:3]:
                evidence_mapped.append({
                    "type": "review_quote",
                    "review_id": str(r["review_id"]),
                    "platform": r["platform"],
                    "rating": float(r["rating"]),
                    "review_date": str(r["review_date"]),
                    "quote": r["review_text"][:250],
                    "source_table": "reviews"
                })

        # Review quotes remain useful even when a pre-computed cluster exists.
        if selected_clusters and negative_reviews:
            for r in negative_reviews[:3]:
                evidence_mapped.append({
                    "type": "review_quote",
                    "review_id": str(r.get("review_id")),
                    "platform": r.get("platform"),
                    "rating": float(r.get("rating") or 0),
                    "review_date": str(r.get("review_date") or ""),
                    "quote": str(r.get("review_text") or "")[:250],
                    "source_table": "reviews"
                })

        # 6. Generate grounded answer deterministically when we have data.
        # For ACTION_RECOMMENDATION with aspect, always produce grounded answer.
        # For HOTEL_ISSUES, also produce grounded answer when we have clusters.
        if intent == "ACTION_RECOMMENDATION" and (aspect or selected_clusters):
            ans = _grounded_fallback_answer(intent, aspect, selected_clusters, negative_reviews)
        elif intent == "HOTEL_ISSUES" and selected_clusters:
            ans = _grounded_fallback_answer(intent, aspect, selected_clusters, negative_reviews)
        else:
            ans = ""

        # General issue summaries may still benefit from LLM synthesis.
        llm = get_llm() if not ans else None

        prompt_persona = (
            "Bạn là ReviewAI, trợ lý phân tích dữ liệu và tư vấn vận hành cấp cao dành riêng cho QUẢN LÝ KHÁCH SẠN.\n"
            "Hãy phân tích và viết một báo cáo tóm tắt các vấn đề hoặc đề xuất cải thiện vận hành dựa trên ngữ cảnh được cung cấp.\n\n"
            "QUY TẮC:\n"
            "1. Tuyệt đối KHÔNG chào hỏi kiểu 'Kính chào Quý khách'.\n"
            "2. Trả lời bằng tiếng Việt.\n"
            "3. Bắt buộc phải có đề xuất hành động cụ thể, phân rõ mức độ ưu tiên và các bộ phận phụ trách liên quan.\n"
            "4. Đưa ra dẫn chứng thực tế (ID review, rating, ngày, quote) nếu có.\n"
            "5. Không bịa đặt số liệu hoặc dẫn chứng.\n"
        )

        user_msg = (
            f"Intent: {intent}\n"
            f"Câu hỏi của quản lý: {query}\n"
            f"Khía cạnh cần tập trung: {aspect or 'Tổng thể'}\n"
            f"Dữ liệu được cung cấp:\n{grounded_context}\n\n"
            "Hãy tổng hợp các vấn đề cần cải thiện và các khuyến nghị hành động ưu tiên trong 24h-48h tới."
        )

        messages_payload = [
            SystemMessage(content=prompt_persona),
            HumanMessage(content=user_msg)
        ]

        if llm is not None:
            try:
                llm_response = await asyncio.wait_for(
                    llm.ainvoke(messages_payload),
                    timeout=45.0
                )
                ans = str(llm_response.content)
            except (asyncio.TimeoutError, TimeoutError):
                logger.warning("Multi-Agent [Issue Agent]: LLM timed out, using fallback.")
                ans = _grounded_fallback_answer(intent, aspect, selected_clusters, negative_reviews)
            except Exception as llm_error:
                logger.warning(f"Multi-Agent [Issue Agent]: LLM unavailable, using grounded fallback: {llm_error}")
                ans = _grounded_fallback_answer(intent, aspect, selected_clusters, negative_reviews)

        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)

        new_messages = list(messages)
        new_messages.append(AIMessage(content=ans))

        return {
            "draft_answer": ans,
            "response": ans,
            "final_answer": ans,
            "messages": new_messages,
            "issues": issues_state,
            "evidence": evidence_mapped,
            "retrieved_reviews": negative_reviews,
            "agent_path": new_path,
            "latency": new_latency
        }
    except Exception as e:
        logger.error(f"Multi-Agent [Issue Agent] failed: {e}")
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        new_errors = add_error(state, agent_name, e)

        fallback_msg = "Chưa đủ dữ liệu để kết luận."
        return {
            "draft_answer": fallback_msg,
            "response": fallback_msg,
            "final_answer": fallback_msg,
            "agent_path": new_path,
            "latency": new_latency,
            "errors": new_errors,
            "evidence": []
        }
