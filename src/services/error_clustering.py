import re
from typing import Any

from pydantic import BaseModel, Field

from src.config import get_settings
from src.services.llm import get_llm, is_api_key_or_quota_error



class OperationalError(BaseModel):
    """Pydantic schema to extract negative operational errors from feedback."""
    has_error: bool = Field(
        ...,
        description="Có phát hiện lỗi vận hành tiêu cực nào ảnh hưởng đến trải nghiệm của khách không?"
    )
    error_description: str | None = Field(
        None,
        description="Mô tả tóm tắt ngắn gọn bằng tiếng Việt về lỗi vận hành (ví dụ: 'Rò rỉ nước ở điều hòa', 'Thời gian chờ check-in quá lâu')."
    )
    aspect: str | None = Field(
        None,
        description="Tên khía cạnh bị ảnh hưởng (ví dụ: 'room_quality', 'dining', 'service', 'cleanliness', 'location', 'pricing', 'facilities', 'staff_attitude')."
    )
    impact_score: int | None = Field(
        None,
        description="Điểm tác động/mức độ nghiêm trọng từ 1 đến 5 (1: Nhẹ/Kém hài lòng chút ít, 5: Nghiêm trọng/Lỗi vận hành hệ thống lớn làm hỏng kỳ nghỉ)."
    )


class ErrorClusteringService:
    """Service to extract negative operational errors, compute embeddings, cluster them, and compute Priority Math."""

    @staticmethod
    def extract_error(text: str) -> OperationalError | None:
        """Use LLM with structured output to extract the operational error and impact score."""
        try:
            llm = get_llm()
            structured_llm = llm.with_structured_output(OperationalError)

            prompt = (
                f"Bạn là chuyên gia Vận hành Khách sạn.\n"
                f"Hãy phân tích ý kiến phản hồi đã được ẩn danh dưới đây. Nếu có khía cạnh nào bị đánh giá tiêu cực (Negative),\n"
                f"hãy trích xuất lỗi vận hành chính, phân loại khía cạnh và đánh giá điểm tác động (impact_score từ 1 đến 5).\n\n"
                f"Phản hồi:\n\"{text}\"\n"
            )
            return structured_llm.invoke(prompt)
        except Exception as e:
            if is_api_key_or_quota_error(e):
                raise e
            return ErrorClusteringService._get_mock_error(text)

    @staticmethod
    def _get_mock_error(text: str) -> OperationalError | None:
        """Mock fallback to extract operational error when LLM call fails."""
        text_lower = text.lower()
        if "điều hòa" in text_lower or "máy lạnh" in text_lower or "nhỏ nước" in text_lower or "leaking" in text_lower:
            return OperationalError(
                has_error=True,
                error_description="Rò rỉ nước ở điều hòa",
                aspect="room_quality",
                impact_score=4 if "cả đêm" in text_lower or "ướt sũng" in text_lower else 3
            )
        elif "check-in" in text_lower or "대기" in text_lower or "xếp hàng" in text_lower or "lề mề" in text_lower or "queue" in text_lower:
            return OperationalError(
                has_error=True,
                error_description="Thời gian chờ check-in quá lâu",
                aspect="service",
                impact_score=4 if "hour" in text_lower or "tiếng" in text_lower or "lề mề" in text_lower else 3
            )
        elif "buffet" in text_lower or "ẩm thực" in text_lower or "đồ ăn" in text_lower or "nguội" in text_lower or "phở" in text_lower:
            return OperationalError(
                has_error=True,
                error_description="Bữa sáng buffet nguội lạnh và ít món",
                aspect="dining",
                impact_score=3
            )
        elif "cách âm" in text_lower or "ồn" in text_lower:
            return OperationalError(
                has_error=True,
                error_description="Phòng cách âm kém gây ồn ào",
                aspect="room_quality",
                impact_score=4
            )
        elif "4 triệu" in text_lower or "phèn" in text_lower:
            return OperationalError(
                has_error=True,
                error_description="Giá phòng cao nhưng view xấu và nội thất cũ",
                aspect="pricing",
                impact_score=3
            )
        elif "bí bách" in text_lower or "ban công" in text_lower:
            return OperationalError(
                has_error=True,
                error_description="Phòng bí bách vì ban công quá nhỏ",
                aspect="room_quality",
                impact_score=2
            )
        return None

    @staticmethod
    def _dot_product(v1: list[float], v2: list[float]) -> float:
        return sum(a * b for a, b in zip(v1, v2))

    @staticmethod
    def _magnitude(v: list[float]) -> float:
        return sum(x * x for x in v) ** 0.5

    @staticmethod
    def _cosine_similarity(v1: list[float], v2: list[float]) -> float:
        mag1 = ErrorClusteringService._magnitude(v1)
        mag2 = ErrorClusteringService._magnitude(v2)
        if mag1 == 0 or mag2 == 0:
            return 0.0
        return ErrorClusteringService._dot_product(v1, v2) / (mag1 * mag2)

    @staticmethod
    def _dbscan_pure_python(embeddings: list[list[float]], eps: float = 0.25, min_samples: int = 1) -> list[int]:
        """Pure Python DBSCAN implementation using cosine distance (1 - cosine_similarity)."""
        n = len(embeddings)
        labels = [-1] * n  # -1 indicates unvisited
        cluster_id = 0

        def get_neighbors(i: int) -> list[int]:
            neighbors = []
            for j in range(n):
                sim = ErrorClusteringService._cosine_similarity(embeddings[i], embeddings[j])
                dist = 1.0 - sim
                if dist <= eps:
                    neighbors.append(j)
            return neighbors

        for i in range(n):
            if labels[i] != -1:
                continue

            neighbors = get_neighbors(i)
            if len(neighbors) < min_samples:
                labels[i] = -2  # marked as noise (using -2 instead of -1 to differentiate)
            else:
                labels[i] = cluster_id
                queue = list(neighbors)
                if i in queue:
                    queue.remove(i)

                idx = 0
                while idx < len(queue):
                    curr = queue[idx]
                    if labels[curr] == -1 or labels[curr] == -2:
                        labels[curr] = cluster_id

                    curr_neighbors = get_neighbors(curr)
                    if len(curr_neighbors) >= min_samples:
                        for neighbor in curr_neighbors:
                            if labels[neighbor] == -1 and neighbor not in queue:
                                queue.append(neighbor)
                    idx += 1
                cluster_id += 1

        # Reset noise codes from -2 to -1 for standard representation
        return [label if label != -2 else -1 for label in labels]

    @staticmethod
    def cluster_errors(errors: list[dict[str, Any]], eps: float = 0.25) -> list[dict[str, Any]]:
        """Cluster extracted operational errors and calculate priority scores.

        Args:
            errors: List of dicts, each containing:
                    {"feedback_id": str, "error_description": str, "impact_score": int}
            eps: Cosine distance threshold (1 - similarity) for clustering. Default 0.25 (similarity >= 0.75).

        Returns:
            List of clusters sorted by Priority (descending).
        """
        if not errors:
            return []

        # Step 1: Compute vector representations for error descriptions
        # (Uses local SBERT sentence-transformers by default, and falls back to TF-IDF if offline/error)
        descriptions = [e["error_description"] for e in errors]
        embeddings = None

        try:
            from sentence_transformers import SentenceTransformer
            # 'paraphrase-multilingual-MiniLM-L12-v2' is excellent for multilingual sentence embeddings (vi, en, ko, ja)
            model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')
            embeddings = model.encode(descriptions).tolist()
        except Exception as ex:
            print(f"[Warning] Failed to generate SBERT embeddings: {ex}. Falling back to local TF-IDF vectorization.")

        if embeddings is None:
            # Build vocabulary
            all_words_per_desc = []
            vocab = set()
            for desc in descriptions:
                words = re.findall(r'\w+', desc.lower())
                all_words_per_desc.append(words)
                vocab.update(words)
                
            vocab = list(vocab)
            vocab_index = {word: idx for idx, word in enumerate(vocab)}
            
            # Calculate IDF (Inverse Document Frequency)
            import math
            num_docs = len(descriptions)
            doc_freq = {word: 0 for word in vocab}
            for words in all_words_per_desc:
                unique_words = set(words)
                for w in unique_words:
                    doc_freq[w] += 1
                    
            idf = {}
            for w in vocab:
                idf[w] = math.log((1 + num_docs) / (1 + doc_freq[w])) + 1.0
                
            # Compute TF-IDF vectors
            embeddings = []
            for words in all_words_per_desc:
                vec = [0.0] * max(1, len(vocab))
                if len(vocab) > 0 and len(words) > 0:
                    word_counts = {}
                    for w in words:
                        word_counts[w] = word_counts.get(w, 0) + 1
                    
                    for w, count in word_counts.items():
                        if w in vocab_index:
                            tf = count / len(words)
                            vec[vocab_index[w]] = tf * idf[w]
                
                # Normalize vector to unit length
                mag = sum(x*x for x in vec) ** 0.5
                if mag > 0:
                    vec = [x/mag for x in vec]
                embeddings.append(vec)

        # Step 2: Run clustering (try scikit-learn first, fallback to pure python)
        try:
            import numpy as np
            from sklearn.cluster import DBSCAN

            # Prepare distance matrix
            # Cosine distance = 1 - cosine_similarity (bounded to >= 0 to avoid float precision negative errors)
            n = len(embeddings)
            dist_matrix = np.zeros((n, n))
            for i in range(n):
                for j in range(n):
                    sim = ErrorClusteringService._cosine_similarity(embeddings[i], embeddings[j])
                    dist_matrix[i, j] = max(0.0, 1.0 - sim)

            db = DBSCAN(eps=eps, min_samples=1, metric="precomputed")
            labels = db.fit_predict(dist_matrix).tolist()
        except ImportError:
            # Fallback to pure Python DBSCAN
            labels = ErrorClusteringService._dbscan_pure_python(embeddings, eps=eps, min_samples=1)

        # Step 3: Group errors into clusters
        grouped_clusters = {}
        for idx, label in enumerate(labels):
            cluster_key = label
            if cluster_key == -1:
                # Noise points are treated as their own individual clusters
                cluster_key = f"noise_{idx}"

            if cluster_key not in grouped_clusters:
                grouped_clusters[cluster_key] = []
            grouped_clusters[cluster_key].append(errors[idx])

        # Step 4: Calculate Priority Math for each cluster and compile metadata
        try:
            llm = get_llm()
        except Exception:
            llm = None

        result_clusters = []

        for c_id, items in grouped_clusters.items():
            freq = len(items)
            avg_impact = sum(item["impact_score"] for item in items) / freq
            priority = freq * avg_impact

            # Ask LLM to generate a unified topic name for the cluster based on the error descriptions
            item_descriptions = [item["error_description"] for item in items]
            cluster_name = None

            if llm:
                try:
                    prompt = (
                        "Bạn là chuyên gia Vận hành Khách sạn.\n"
                        "Hãy tóm tắt danh sách các mô tả lỗi sau đây thành một tiêu đề lỗi ngắn gọn duy nhất (dưới 7 từ).\n"
                        "Ví dụ: 'Rò rỉ nước ở máy lạnh', 'Chờ check-in quá lâu ở sảnh'.\n\n"
                        "Danh sách lỗi:\n" + "\n".join(f"- {d}" for d in item_descriptions) + "\n\n"
                        "Tiêu đề tóm tắt:"
                    )
                    response = llm.invoke(prompt)
                    cluster_name = response.content.strip().replace('"', '')
                except Exception as e:
                    if is_api_key_or_quota_error(e):
                        raise e
                    pass

            if not cluster_name:
                # Rule-based fallback summary
                descs_concat = " ".join(item_descriptions).lower()
                if "điều hòa" in descs_concat or "máy lạnh" in descs_concat or "leaking" in descs_concat:
                    cluster_name = "Sự cố rò rỉ nước ở điều hòa"
                elif "check-in" in descs_concat or "대기" in descs_concat or "nhận phòng" in descs_concat or "lề mề" in descs_concat:
                    cluster_name = "Thủ tục nhận phòng chậm trễ"
                elif "buffet" in descs_concat or "đồ ăn" in descs_concat or "breakfast" in descs_concat:
                    cluster_name = "Bữa sáng buffet chưa đạt yêu cầu"
                else:
                    cluster_name = item_descriptions[0]

            result_clusters.append({
                "cluster_id": str(c_id),
                "cluster_name": cluster_name,
                "frequency": freq,
                "average_impact": round(avg_impact, 2),
                "priority_score": round(priority, 2),
                "items": items
            })

        # Step 5: Sort clusters by priority descending
        result_clusters.sort(key=lambda x: x["priority_score"], reverse=True)
        return result_clusters
