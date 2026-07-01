#!/usr/bin/env python
# -*- coding: utf-8 -*-

"""
csv_review_analysis_agent.py
================================================================================
Vai trò: Senior Backend Engineer + AI Data Pipeline Engineer
Mục tiêu: Đọc review từ file CSV, phân tích khía cạnh (aspect) và cảm xúc (sentiment) 
          bằng OpenAI gpt-4o-mini, lưu kết quả phân tích vào PostgreSQL DB và lưu file backup JSON.
================================================================================
"""

import os
import sys
import csv
import json
import time
import argparse
import urllib.parse
from datetime import datetime
import ast

# Import các thư viện bên thứ ba
try:
    from dotenv import load_dotenv
    import psycopg2
    from psycopg2.extras import RealDictCursor
    from openai import OpenAI
except ImportError as e:
    print(f"Lỗi: Thiếu thư viện. Vui lòng cài đặt bằng lệnh: pip install psycopg2-binary python-dotenv openai")
    print(f"Chi tiết lỗi: {e}")
    sys.exit(1)

# Cấu hình UTF-8 cho stdout trên console Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

# Tải cấu hình từ .env
load_dotenv()

# --- ĐỌC CẤU HÌNH TỪ BIẾN MÔI TRƯỜNG ---
OPENAI_API_KEY = os.getenv("REVIEW_OPENAI_API_KEY")
if not OPENAI_API_KEY:
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

# Đọc database URL
DATABASE_URL = os.getenv("ANALYSIS_DATABASE_URL")
if not DATABASE_URL:
    DATABASE_URL = os.getenv("DATABASE_URL")

# Cấu hình CSV & Mặc định
CSV_PATH = os.getenv("CSV_PATH", "./review/reviews.csv")
CSV_HOTEL_ID_COLUMN = os.getenv("CSV_HOTEL_ID_COLUMN", "hotel_id")
CSV_TEXT_COLUMN = os.getenv("CSV_TEXT_COLUMN", "review_text")
CSV_TITLE_COLUMN = os.getenv("CSV_TITLE_COLUMN", "review_title")
CSV_RATING_COLUMN = os.getenv("CSV_RATING_COLUMN", "rating")
CSV_LANGUAGE_COLUMN = os.getenv("CSV_LANGUAGE_COLUMN", "language")
CSV_DATE_COLUMN = os.getenv("CSV_DATE_COLUMN", "review_date")
CSV_RATING_SCALE = os.getenv("CSV_RATING_SCALE", "5")
DEFAULT_PLATFORM_ID = int(os.getenv("DEFAULT_PLATFORM_ID", "1"))
OUTPUT_DIR = os.getenv("OUTPUT_DIR", "analysis_outputs")


# --- HELPER FUNCTIONS ---

def mask_password(url):
    """Ẩn mật khẩu trong Database URL khi in ra log để bảo mật."""
    try:
        parsed = urllib.parse.urlparse(url)
        if parsed.password:
            netloc = f"{parsed.username}:******@{parsed.hostname}:{parsed.port}"
            return parsed._replace(netloc=netloc).geturl()
    except Exception:
        pass
    return url


def validate_config():
    """Kiểm tra tính hợp lệ của cấu hình .env."""
    if not OPENAI_API_KEY:
        print("Thiếu OPENAI_API_KEY (hoặc REVIEW_OPENAI_API_KEY) trong .env")
        sys.exit(1)

    if not DATABASE_URL:
        print("Thiếu database URL (ANALYSIS_DATABASE_URL hoặc DATABASE_URL) trong .env")
        sys.exit(1)

    db_url_lower = DATABASE_URL.lower()
    if "sqlite:///" in db_url_lower:
        print("Sai database URL: agent này cần PostgreSQL, không dùng SQLite. Hãy thêm ANALYSIS_DATABASE_URL=postgresql+psycopg2://postgres:123456@localhost:5432/ai20k_193_review_intelligence vào .env")
        sys.exit(1)

    if not (db_url_lower.startswith("postgresql://") or db_url_lower.startswith("postgresql+psycopg2://") or db_url_lower.startswith("postgres://")):
        print(f"Sai database URL: URL phải là PostgreSQL. Nhận được: {DATABASE_URL}")
        sys.exit(1)


def resolve_db_hotel_id(conn, target_hotel_id, csv_path):
    """
    Ánh xạ từ target_hotel_id (đọc từ command line / CSV offering_id)
    sang id khóa chính trong bảng hotels của Database.
    """
    cursor = conn.cursor()
    # 1. Thử tìm trực tiếp xem target_hotel_id có tồn tại trong bảng hotels không
    cursor.execute("SELECT id FROM hotels WHERE id = %s", (target_hotel_id,))
    row = cursor.fetchone()
    if row:
        cursor.close()
        return row[0]
        
    # 2. Nếu không tìm thấy, thử tìm tên khách sạn từ offerings.csv
    # để truy vấn ngược lại Database theo tên.
    offerings_path = os.path.join(os.path.dirname(csv_path), "offerings.csv")
    hotel_name = None
    if os.path.exists(offerings_path):
        try:
            with open(offerings_path, 'r', encoding='utf-8', errors='ignore') as f:
                reader = csv.DictReader(f)
                for orow in reader:
                    if str(orow.get('id', '')).strip() == str(target_hotel_id):
                        hotel_name = orow.get('name', '').strip()
                        break
        except Exception as e:
            print(f"Lưu ý: Lỗi khi đọc file offerings.csv: {e}")
            
    if hotel_name:
        # Tìm trong DB theo tên (so khớp chính xác hoặc không phân biệt hoa thường)
        cursor.execute("SELECT id FROM hotels WHERE name = %s", (hotel_name,))
        row = cursor.fetchone()
        if not row:
            cursor.execute("SELECT id FROM hotels WHERE name ILIKE %s", (f"%{hotel_name}%",))
            row = cursor.fetchone()
            
        if row:
            db_id = row[0]
            print(f"Ánh xạ thành công: CSV offering_id {target_hotel_id} -> Database hotel_id {db_id} ('{hotel_name}')")
            cursor.close()
            return db_id

    # 3. Nếu vẫn không tìm thấy, ném lỗi rõ ràng
    cursor.close()
    raise ValueError(
        f"Không thể tìm thấy khách sạn tương ứng với ID {target_hotel_id} trong bảng 'hotels'. "
        f"Vui lòng kiểm tra lại bảng 'hotels' hoặc file offerings.csv để đảm bảo thông tin khớp."
    )


def get_db_connection(db_url):
    """Kết nối tới PostgreSQL DB."""
    # Làm sạch URL SQLAlchemy sang định dạng psycopg2 thuần
    cleaned_url = db_url
    if cleaned_url.startswith("postgresql+psycopg2://"):
        cleaned_url = cleaned_url.replace("postgresql+psycopg2://", "postgresql://", 1)
    
    try:
        conn = psycopg2.connect(cleaned_url)
        return conn
    except Exception as e:
        print(f"Lỗi: Không thể kết nối tới PostgreSQL với URL: {mask_password(db_url)}")
        print(f"Chi tiết lỗi: {e}")
        sys.exit(1)


def parse_rating(val):
    """Phân tích điểm số từ CSV (hỗ trợ cả dạng số và dạng dictionary TripAdvisor)."""
    if not val:
        return 0.0
    val_str = str(val).strip()
    # Nếu là chuỗi dạng dict của TripAdvisor (ví dụ: "{'service': 5.0, 'overall': 5.0, ...}")
    if val_str.startswith('{') and val_str.endswith('}'):
        try:
            d = ast.literal_eval(val_str)
            if isinstance(d, dict):
                return float(d.get('overall', 0.0))
        except Exception:
            pass
    try:
        return float(val_str)
    except ValueError:
        return 0.0


def parse_date(date_str):
    """Chuẩn hóa chuỗi ngày tháng sang đối tượng date hoặc chuỗi định dạng YYYY-MM-DD."""
    if not date_str:
        return None
    date_str = date_str.strip()
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%Y/%m/%d", "%d/%m/%Y"):
        try:
            return datetime.strptime(date_str, fmt).date()
        except ValueError:
            pass
    # Xử lý dạng "December 2012"
    try:
        dt = datetime.strptime(date_str, "%B %Y")
        return dt.date()
    except ValueError:
        pass
    
    return None


def inspect_csv(csv_path, hotel_col):
    """Đọc và in thông tin kiểm tra file CSV."""
    if not os.path.exists(csv_path):
        print(f"Lỗi: Không tìm thấy file CSV tại {csv_path}")
        sys.exit(1)

    print(f"--- INSPECT CSV ---")
    print(f"Đường dẫn CSV: {csv_path}")
    start_time = time.perf_counter()

    headers = []
    samples = []
    hotel_count = 0
    target_hotel_id = "214197"

    with open(csv_path, 'r', encoding='utf-8', errors='ignore') as f:
        reader = csv.DictReader(f)
        headers = reader.fieldnames or []
        for row in reader:
            h_id = str(row.get(hotel_col, '')).strip()
            if h_id == target_hotel_id:
                hotel_count += 1
            if len(samples) < 5:
                samples.append(row)

    duration = time.perf_counter() - start_time
    print(f"Thời gian quét CSV: {duration:.2f}s")
    print(f"Các cột phát hiện trong CSV: {headers}")
    print("\n--- 5 DÒNG MẪU ĐẦU TIÊN ---")
    for i, s in enumerate(samples, 1):
        print(f"Dòng {i}: {s}")
    print(f"\nTổng số review của hotel_id = 214197 trong CSV: {hotel_count}")


def get_hotel_reviews_from_csv(csv_path, target_hotel_id, limit, hotel_col, text_col, title_col, rating_col, date_col, lang_col):
    """Stream file CSV để lọc ra tối đa 'limit' review hợp lệ của khách sạn mục tiêu."""
    if not os.path.exists(csv_path):
        print(f"Lỗi: Không tìm thấy file CSV tại {csv_path}")
        sys.exit(1)

    reviews = []
    with open(csv_path, 'r', encoding='utf-8', errors='ignore') as f:
        reader = csv.DictReader(f)
        headers = reader.fieldnames or []

        # Kiểm tra sự tồn tại của các cột cấu hình trong CSV
        missing_cols = []
        for col, col_name in [
            ("CSV_HOTEL_ID_COLUMN", hotel_col),
            ("CSV_TEXT_COLUMN", text_col),
            ("CSV_RATING_COLUMN", rating_col)
        ]:
            if col_name not in headers:
                missing_cols.append(f"{col} ({col_name})")

        # Kiểm tra các cột tùy chọn nếu cấu hình tồn tại trong .env
        for col, col_name in [
            ("CSV_TITLE_COLUMN", title_col),
            ("CSV_DATE_COLUMN", date_col),
            ("CSV_LANGUAGE_COLUMN", lang_col)
        ]:
            if col_name and col_name not in headers:
                print(f"Lưu ý: Cột tùy chọn {col} ('{col_name}') không có trong CSV. Cột này sẽ được bỏ qua.")

        if missing_cols:
            print(f"Lỗi: Các cột bắt buộc cấu hình trong .env không tồn tại trong CSV: {missing_cols}")
            print(f"Các cột thực tế có trong CSV là: {headers}")
            sys.exit(1)

        rating_scale = int(CSV_RATING_SCALE)

        seen_texts = set()
        for row in reader:
            h_id = str(row.get(hotel_col, '')).strip()
            if h_id == str(target_hotel_id):
                text = row.get(text_col, '').strip()
                # Loại bỏ các review rỗng, quá ngắn hoặc không có giá trị phân tích (dưới 15 ký tự hoặc ít hơn 4 từ)
                if not text or len(text) < 15 or len(text.split()) < 4:
                    continue

                # Chống trùng lặp nội dung ngay trong tệp CSV của lượt chạy này
                if text in seen_texts:
                    continue
                seen_texts.add(text)

                title = row.get(title_col, '').strip() if title_col and title_col in row else ''
                raw_rating = row.get(rating_col, '').strip()
                rating_val = parse_rating(raw_rating)

                # Chuẩn hóa điểm số
                if rating_scale == 5:
                    normalized_rating = rating_val * 2
                else:
                    normalized_rating = rating_val

                date_val = row.get(date_col, '').strip() if date_col and date_col in row else ''
                lang_val = row.get(lang_col, '').strip() if lang_col and lang_col in row else ''

                reviews.append({
                    'hotel_id': target_hotel_id,
                    'platform_id': DEFAULT_PLATFORM_ID,
                    'original_rating': rating_val,
                    'normalized_rating': normalized_rating,
                    'review_title': title,
                    'review_text': text,
                    'language': lang_val,
                    'review_date': parse_date(date_val)
                })

                if len(reviews) >= limit:
                    break

    return reviews, headers


def find_existing_review(conn, hotel_id, platform_id, review_text, review_date=None, original_rating=None, review_title=None):
    """Kiểm tra xem review đã tồn tại trong DB chưa để tránh trùng lặp."""
    cursor = conn.cursor()
    query = """
        SELECT id FROM reviews 
        WHERE hotel_id = %s 
          AND platform_id = %s 
          AND review_text = %s
    """
    params = [hotel_id, platform_id, review_text]

    if review_date:
        query += " AND review_date = %s"
        params.append(review_date)
    else:
        query += " AND review_date IS NULL"

    if original_rating is not None:
        query += " AND original_rating = %s"
        params.append(original_rating)
    else:
        query += " AND original_rating IS NULL"

    if review_title:
        query += " AND review_title = %s"
        params.append(review_title)
    else:
        query += " AND review_title IS NULL"

    query += " LIMIT 1"
    cursor.execute(query, tuple(params))
    row = cursor.fetchone()
    cursor.close()
    return row[0] if row else None


def insert_review(conn, r):
    """Insert review gốc vào bảng reviews."""
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO reviews (
            hotel_id, platform_id, import_batch_id, external_review_id,
            author_name, author_profile_url, original_rating, normalized_rating,
            rating_scale_min, rating_scale_max, review_title, review_text,
            language, stay_date, review_date, processing_status, created_at, updated_at
        ) VALUES (
            %s, %s, NULL, NULL,
            NULL, NULL, %s, %s,
            1.00, 10.00, %s, %s,
            %s, NULL, %s, 'imported', NOW(), NOW()
        ) RETURNING id
    """, (
        r['hotel_id'],
        r['platform_id'],
        r['original_rating'],
        r['normalized_rating'],
        r['review_title'],
        r['review_text'],
        r['language'],
        r['review_date']
    ))
    new_id = cursor.fetchone()[0]
    cursor.close()
    return new_id


def filter_unprocessed_reviews(conn, reviews_list):
    """Lọc bỏ những review đã từng phân tích (đã tồn tại trong review_aspects)."""
    if not reviews_list:
        return []
    review_ids = [r['id'] for r in reviews_list if r.get('id')]
    if not review_ids:
        return reviews_list

    cursor = conn.cursor()
    # Chuyển đổi tuple để tương thích SQL
    if len(review_ids) == 1:
        cursor.execute("SELECT DISTINCT review_id FROM review_aspects WHERE review_id = %s", (review_ids[0],))
    else:
        cursor.execute("SELECT DISTINCT review_id FROM review_aspects WHERE review_id IN %s", (tuple(review_ids),))
    processed_ids = {row[0] for row in cursor.fetchall()}
    cursor.close()

    return [r for r in reviews_list if r.get('id') not in processed_ids]


def call_openai_analysis(reviews_to_analyze):
    """Gọi OpenAI GPT-4o-mini để thực hiện phân tích khía cạnh & cảm xúc (có retry)."""
    client = OpenAI(api_key=OPENAI_API_KEY)
    
    # Chuẩn bị payload gửi lên
    reviews_payload = []
    for r in reviews_to_analyze:
        reviews_payload.append({
            "review_id": r.get("id"),
            "text": r.get("review_text")
        })

    system_prompt = (
        "You are an expert AI data analyst specialized in hotel reviews.\n"
        "Your task is to analyze a list of hotel reviews and perform aspect-based sentiment analysis.\n"
        "Analyze ONLY these 6 aspects: 'room', 'service', 'food', 'checkin', 'location', 'value'.\n\n"
        "For each review:\n"
        "1. Provide a short summary in Vietnamese.\n"
        "2. For each of the 6 aspects, determine if it is mentioned in the review text.\n"
        "3. If mentioned is true:\n"
        "   - 'evidence': extract the exact quote/evidence in Vietnamese from the review text.\n"
        "   - 'score': score from 1 to 10 based on these rules:\n"
        "     * 1-2 = very bad\n"
        "     * 3-4 = negative\n"
        "     * 5-6 = neutral / normal / unclear\n"
        "     * 7-8 = good\n"
        "     * 9-10 = very good\n"
        "   - 'sentiment': string matching 'negative' (if score is 1-4), 'neutral' (if score is 5-6), or 'positive' (if score is 7-10).\n"
        "   - 'confidence': confidence score as a float from 0.0 to 1.0.\n"
        "   - 'reason': explanation in Vietnamese for the score and sentiment.\n"
        "4. If mentioned is false:\n"
        "   - Set mentioned = false, score = 5, sentiment = 'neutral', confidence = 0.0, evidence = '', and a brief reason.\n\n"
        "You must return a valid JSON object matching this schema:\n"
        "{\n"
        "  \"items\": [\n"
        "    {\n"
        "      \"review_id\": <integer matching the input review_id>,\n"
        "      \"summary\": \"Tóm tắt ngắn\",\n"
        "      \"aspects\": [\n"
        "        {\n"
        "          \"aspect\": \"room\",\n"
        "          \"mentioned\": true,\n"
        "          \"score\": 8,\n"
        "          \"sentiment\": \"positive\",\n"
        "          \"confidence\": 0.91,\n"
        "          \"evidence\": \"...\",\n"
        "          \"reason\": \"...\"\n"
        "        }\n"
        "      ]\n"
        "    }\n"
        "  ]\n"
        "}"
    )

    max_retries = 5
    for attempt in range(max_retries):
        try:
            response = client.chat.completions.create(
                model=OPENAI_MODEL,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": json.dumps(reviews_payload, ensure_ascii=False)}
                ],
                response_format={"type": "json_object"},
                temperature=0.0
            )
            return response
        except Exception as e:
            if attempt == max_retries - 1:
                raise e
            sleep_time = (2 ** attempt) + 0.5
            print(f"Lỗi gọi OpenAI API (Lượt thử {attempt+1}/{max_retries}): {e}. Thử lại sau {sleep_time:.1f}s...")
            time.sleep(sleep_time)



def process_reviews_in_parallel(reviews_to_process, batch_size=10, max_workers=10):
    """
    Gửi các batch review lên OpenAI song song sử dụng ThreadPoolExecutor.
    Trả về: (parsed_items, total_input_tokens, total_output_tokens, total_openai_latency_ms)
    """
    import concurrent.futures
    import threading

    chunks = [reviews_to_process[i:i + batch_size] for i in range(0, len(reviews_to_process), batch_size)]
    total_chunks = len(chunks)
    print(f"Chia làm {total_chunks} batch để phân tích (mỗi batch tối đa {batch_size} reviews, số workers song song: {max_workers})...")

    parsed_items = []
    total_input_tokens = 0
    total_output_tokens = 0
    total_openai_latency_ms = 0

    lock = threading.Lock()

    def process_chunk(chunk, chunk_idx):
        nonlocal total_input_tokens, total_output_tokens, total_openai_latency_ms
        print(f"Đang gửi batch {chunk_idx}/{total_chunks} ({len(chunk)} reviews) lên OpenAI...")
        openai_start = time.perf_counter()
        
        response = call_openai_analysis(chunk)
        
        chunk_latency = int((time.perf_counter() - openai_start) * 1000)
        
        input_tokens = 0
        output_tokens = 0
        if hasattr(response, 'usage') and response.usage:
            input_tokens = getattr(response.usage, 'prompt_tokens', 0)
            output_tokens = getattr(response.usage, 'completion_tokens', 0)
            
        chunk_result = json.loads(response.choices[0].message.content)
        items = chunk_result.get("items", [])
        
        with lock:
            total_input_tokens += input_tokens
            total_output_tokens += output_tokens
            total_openai_latency_ms += chunk_latency
            parsed_items.extend(items)

    with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = {executor.submit(process_chunk, chunk, idx): idx for idx, chunk in enumerate(chunks, 1)}
        for future in concurrent.futures.as_completed(futures):
            idx = futures[future]
            try:
                future.result()
            except Exception as e:
                print(f"[LỖI] Batch {idx} thất bại sau các lượt thử lại: {e}")
                raise e

    return parsed_items, total_input_tokens, total_output_tokens, total_openai_latency_ms


def save_json_output(hotel_id, limit, data):
    """Lưu file backup JSON kết quả phân tích."""
    if not os.path.exists(OUTPUT_DIR):
        os.makedirs(OUTPUT_DIR)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"review_analysis_hotel_{hotel_id}_limit_{limit}_{timestamp}.json"
    filepath = os.path.join(OUTPUT_DIR, filename)
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return filepath


# --- CHƯƠNG TRÌNH CHÍNH ---

def main():
    validate_config()

    parser = argparse.ArgumentParser(description="CSV Review Analysis Agent - ReviewAI Project")
    parser.add_argument("--inspect-csv", action="store_true", help="Inspect CSV file info and exit")
    parser.add_argument("--hotel-id", type=str, default="214197", help="Target hotel_id or comma-separated list of IDs to process")
    parser.add_argument("--limit", type=int, default=10, help="Number of reviews to process")
    parser.add_argument("--dry-run", action="store_true", help="Run analysis but do not save to DB")
    parser.add_argument("--workers", type=int, default=10, help="Number of parallel workers for calling OpenAI API")
    args = parser.parse_args()

    # 1. Inspect CSV Mode
    if args.inspect_csv:
        inspect_csv(CSV_PATH, CSV_HOTEL_ID_COLUMN)
        sys.exit(0)

    # Phân tách danh sách hotel_id
    hotel_ids = []
    for h in args.hotel_id.split(","):
        h_str = h.strip()
        if h_str.isdigit():
            hotel_ids.append(int(h_str))
    
    if not hotel_ids:
        print("Danh sách hotel_id không hợp lệ.")
        sys.exit(1)

    print(f"=== ĐANG CHẠY AGENT PHÂN TÍCH REVIEW ===")
    print(f"Đường dẫn CSV: {CSV_PATH}")
    print(f"Database URL: {mask_password(DATABASE_URL)}")
    print(f"Danh sách Hotel ID mục tiêu: {hotel_ids}")
    print(f"Giới hạn số lượng review mỗi khách sạn (Limit): {args.limit}")
    print(f"Model OpenAI đang dùng: {OPENAI_MODEL}")

    # 2. Dry-run Mode
    if args.dry_run:
        print("\n--- CHẾ ĐỘ DRY-RUN ---")
        print("Không ghi vào CSDL. Chỉ gọi OpenAI và lưu file JSON.")
        
        for hotel_id in hotel_ids:
            print(f"\n======================================")
            print(f"DRY-RUN KHÁCH SẠN: {hotel_id}")
            print(f"======================================")
            
            # Đọc review từ CSV
            reviews, headers = get_hotel_reviews_from_csv(
                CSV_PATH, hotel_id, args.limit,
                CSV_HOTEL_ID_COLUMN, CSV_TEXT_COLUMN, CSV_TITLE_COLUMN,
                CSV_RATING_COLUMN, CSV_DATE_COLUMN, CSV_LANGUAGE_COLUMN
            )

            print(f"Tổng số review hợp lệ tìm thấy cho hotel_id={hotel_id} từ CSV: {len(reviews)}")
            if not reviews:
                print(f"Không tìm thấy review nào cho hotel_id={hotel_id} trong CSV. Bỏ qua.")
                continue
            
            # Gán ID giả lập để phân tích
            for idx, r in enumerate(reviews):
                r['id'] = idx + 1

            start_time = time.perf_counter()
            try:
                BATCH_SIZE = 10
                parsed_items, total_input_tokens, total_output_tokens, total_openai_latency_ms = process_reviews_in_parallel(
                    reviews, BATCH_SIZE, args.workers
                )
                    
                latency_ms = int((time.perf_counter() - start_time) * 1000)
                cost_usd = (total_input_tokens * 0.15 / 1000000) + (total_output_tokens * 0.60 / 1000000)

                result_json = {"items": parsed_items}
                filepath = save_json_output(hotel_id, args.limit, result_json)

                print(f"\n[KẾT QUẢ DRY-RUN KHÁCH SẠN {hotel_id}]")
                print(f"- File JSON kết quả: {filepath}")
                print(f"- Thời gian phản hồi (Latency): {latency_ms} ms")
                print(f"- Tokens đầu vào (Input): {total_input_tokens}")
                print(f"- Tokens đầu ra (Output): {total_output_tokens}")
                print(f"- Tổng số Tokens: {total_input_tokens + total_output_tokens}")
                print(f"- Chi phí ước tính: {cost_usd:.6f} USD")
                
            except Exception as e:
                print(f"Lỗi khi chạy dry-run cho khách sạn {hotel_id}: {e}")

        sys.exit(0)

    # 3. Real Run Mode
    print("\n--- CHẠY THẬT (DATABASE WRITE ACTIVE) ---")
    conn = get_db_connection(DATABASE_URL)
    
    # Lấy mapping Aspects hiện có từ DB
    aspect_mapping = {}
    try:
        aspect_mapping = {
            'room': 1,
            'service': 2,
            'food': 3,
            'checkin': 4,
            'location': 5,
            'value': 6
        }
        cursor = conn.cursor()
        cursor.execute("SELECT id, name FROM aspects")
        db_aspects = cursor.fetchall()
        for row in db_aspects:
            aspect_mapping[row[1].lower()] = row[0]
        cursor.close()
    except Exception as e:
        print(f"Lưu ý: Không thể lấy aspect mapping từ DB ({e}), sử dụng mapping mặc định.")
        conn.rollback()

    try:
        for hotel_id in hotel_ids:
            print(f"\n======================================")
            print(f"ĐANG PHÂN TÍCH KHÁCH SẠN: {hotel_id}")
            print(f"======================================")
            
            # Đọc review từ CSV
            reviews, headers = get_hotel_reviews_from_csv(
                CSV_PATH, hotel_id, args.limit,
                CSV_HOTEL_ID_COLUMN, CSV_TEXT_COLUMN, CSV_TITLE_COLUMN,
                CSV_RATING_COLUMN, CSV_DATE_COLUMN, CSV_LANGUAGE_COLUMN
            )

            print(f"Tổng số review hợp lệ tìm thấy cho hotel_id={hotel_id} từ CSV: {len(reviews)}")
            if not reviews:
                print(f"Không tìm thấy review nào cho hotel_id={hotel_id} trong CSV. Bỏ qua.")
                continue

            # Ánh xạ target_hotel_id sang Database ID thực tế
            try:
                db_hotel_id = resolve_db_hotel_id(conn, hotel_id, CSV_PATH)
                for r in reviews:
                    r['hotel_id'] = db_hotel_id
            except Exception as e:
                print(f"[LỖI] Không thể ánh xạ hotel_id {hotel_id} sang Database ID ({e}). Bỏ qua.")
                continue

            # Tạo trước dòng model_runs dạng 'running'
            model_run_id = None
            try:
                cursor = conn.cursor()
                cursor.execute("""
                    INSERT INTO model_runs (
                        model_name, task_type, input_tokens, output_tokens, cost_usd, latency_ms, status, error_message, created_at
                    ) VALUES (%s, %s, 0, 0, 0.0, NULL, 'running', NULL, NOW()) RETURNING id
                """, (OPENAI_MODEL, f'csv_review_analysis_agent_hotel_{hotel_id}'))
                model_run_id = cursor.fetchone()[0]
                conn.commit()
                cursor.close()
                print(f"Đã tạo lượt chạy phân tích trong CSDL: model_run_id = {model_run_id}")
            except Exception as e:
                print(f"Lỗi tạo bản ghi model_runs cho khách sạn {hotel_id}: {e}")
                conn.rollback()

            # Bắt đầu transaction lớn để xử lý dữ liệu khách sạn này
            conn.autocommit = False
            start_time = time.perf_counter()

            try:
                # Bước A: Kiểm tra và insert review gốc vào DB
                new_reviews_inserted = 0
                existing_reviews_used = 0

                for r in reviews:
                    existing_id = find_existing_review(
                        conn, r['hotel_id'], r['platform_id'], r['review_text'],
                        r['review_date'], r['original_rating'], r['review_title']
                    )
                    if existing_id:
                        r['id'] = existing_id
                        existing_reviews_used += 1
                    else:
                        r['id'] = insert_review(conn, r)
                        new_reviews_inserted += 1

                print(f"-> Đã check-in các review vào bảng 'reviews':")
                print(f"   + Số review insert mới: {new_reviews_inserted}")
                print(f"   + Số review đã tồn tại (sử dụng lại ID): {existing_reviews_used}")

                # Bước B: Lọc bỏ review đã từng được chấm điểm (có dòng trong review_aspects)
                unprocessed_reviews = filter_unprocessed_reviews(conn, reviews)
                print(f"-> Số lượng review cần chấm điểm (chưa có trong review_aspects): {len(unprocessed_reviews)}")

                if not unprocessed_reviews:
                    print("Tất cả review của khách sạn này đều đã được chấm điểm từ trước.")
                    conn.rollback()
                    
                    # Cập nhật model_runs kết thúc thành công (không tốn token)
                    if model_run_id:
                        cursor = conn.cursor()
                        cursor.execute("""
                            UPDATE model_runs 
                            SET status = 'completed', latency_ms = %s, error_message = 'All reviews were already analyzed'
                            WHERE id = %s
                        """, (int((time.perf_counter() - start_time) * 1000), model_run_id))
                        conn.commit()
                        cursor.close()
                    continue

                # Bước C: Gọi OpenAI GPT song song
                BATCH_SIZE = 10
                parsed_items, total_input_tokens, total_output_tokens, total_openai_latency_ms = process_reviews_in_parallel(
                    unprocessed_reviews, BATCH_SIZE, args.workers
                )
                cost_usd = (total_input_tokens * 0.15 / 1000000) + (total_output_tokens * 0.60 / 1000000)
                result_json = {"items": parsed_items}

                # Bước D: Insert dữ liệu review_aspects, sentiment_results và flat_review_analysis
                review_aspect_inserted = 0
                sentiment_inserted = 0
                flat_records_inserted = 0

                cursor = conn.cursor()
                for item in parsed_items:
                    rev_id = item.get("review_id")
                    # Kiểm tra an toàn xem id này có đúng là đã gửi đi phân tích
                    if rev_id not in [r['id'] for r in unprocessed_reviews]:
                        continue

                    summary = item.get("summary", "")

                    for aspect_item in item.get("aspects", []):
                        aspect_name = aspect_item.get("aspect", "").lower()
                        mentioned = aspect_item.get("mentioned", False)
                        evidence = aspect_item.get("evidence", "")
                        confidence = aspect_item.get("confidence", 0.0)
                        score = aspect_item.get("score", 5)
                        sentiment = aspect_item.get("sentiment", "neutral")
                        reason = aspect_item.get("reason", "")

                        # 1. Luôn ghi nhận vào bảng phẳng flat_review_analysis (cho mọi khía cạnh, cả mentioned=true và false)
                        cursor.execute("""
                            INSERT INTO flat_review_analysis (
                                review_id, summary, aspect, mentioned, score, 
                                sentiment, confidence, evidence, reason, model_run_id, created_at
                            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW())
                        """, (
                            rev_id, summary, aspect_name, mentioned, score,
                            sentiment, confidence, evidence, reason, model_run_id
                        ))
                        flat_records_inserted += 1

                        # 2. Ghi nhận vào các bảng chuẩn hóa cũ nếu khía cạnh đó được nhắc tới (mentioned = true)
                        if mentioned:
                            aspect_id = aspect_mapping.get(aspect_name)
                            if not aspect_id:
                                continue  # Bỏ qua khía cạnh không có trong mapping CSDL

                            # Insert review_aspects
                            cursor.execute("""
                                INSERT INTO review_aspects (
                                    review_id, aspect_id, extracted_text, confidence_score, model_run_id, created_at
                                ) VALUES (%s, %s, %s, %s, %s, NOW()) RETURNING id
                            """, (rev_id, aspect_id, evidence, confidence, model_run_id))
                            review_aspect_id = cursor.fetchone()[0]
                            review_aspect_inserted += 1

                            # Insert sentiment_results (Quy đổi điểm 1-10 về thang -1 đến 1)
                            db_sentiment_score = float((score - 5.5) / 4.5)
                            db_sentiment_score = max(-1.0, min(1.0, db_sentiment_score))

                            cursor.execute("""
                                INSERT INTO sentiment_results (
                                    review_aspect_id, sentiment_label, sentiment_score, confidence_score, reason, model_run_id, created_at
                                ) VALUES (%s, %s, %s, %s, %s, %s, NOW())
                            """, (review_aspect_id, sentiment, db_sentiment_score, confidence, reason, model_run_id))
                            sentiment_inserted += 1

                # Hoàn tất lưu CSDL cho khách sạn này
                conn.commit()
                total_latency_ms = int((time.perf_counter() - start_time) * 1000)

                # Lưu backup file JSON kết quả
                filepath = save_json_output(hotel_id, args.limit, result_json)

                print(f"\n[KẾT QUẢ CHẠY THẬT THÀNH CÔNG - KHÁCH SẠN {hotel_id}]")
                print(f"- Đã COMMIT dữ liệu vào Database.")
                print(f"- Số dòng insert vào 'review_aspects': {review_aspect_inserted}")
                print(f"- Số dòng insert vào 'sentiment_results': {sentiment_inserted}")
                print(f"- Số dòng insert vào 'flat_review_analysis': {flat_records_inserted}")
                print(f"- Tổng số Tokens đầu vào: {total_input_tokens}")
                print(f"- Tổng số Tokens đầu ra: {total_output_tokens}")
                print(f"- Chi phí API ước tính: {cost_usd:.6f} USD")
                print(f"- Thời gian gọi OpenAI (tổng): {total_openai_latency_ms} ms")
                print(f"- Tổng thời gian chạy tác vụ: {total_latency_ms} ms")
                print(f"- File JSON lưu backup: {filepath}")

                # Cập nhật kết quả thành công vào model_runs
                if model_run_id:
                    cursor = conn.cursor()
                    cursor.execute("""
                        UPDATE model_runs 
                        SET status = 'completed', input_tokens = %s, output_tokens = %s, cost_usd = %s, latency_ms = %s, error_message = NULL
                        WHERE id = %s
                    """, (total_input_tokens, total_output_tokens, cost_usd, total_latency_ms, model_run_id))
                    conn.commit()
                    cursor.close()

            except Exception as e:
                # Nếu có bất kỳ lỗi nào xảy ra với khách sạn này, rollback khách sạn đó
                conn.rollback()
                total_latency_ms = int((time.perf_counter() - start_time) * 1000)
                print(f"\n[LỖI KHÁCH SẠN {hotel_id}] Đã ROLLBACK transaction!")
                print(f"Chi tiết lỗi: {e}")

                # Cập nhật trạng thái thất bại vào model_runs
                if model_run_id:
                    try:
                        cursor = conn.cursor()
                        cursor.execute("""
                            UPDATE model_runs 
                            SET status = 'failed', error_message = %s, latency_ms = %s
                            WHERE id = %s
                        """, (str(e), total_latency_ms, model_run_id))
                        conn.commit()
                        cursor.close()
                    except Exception as ex:
                        print(f"Lỗi cập nhật model_runs: {ex}")

    finally:
        conn.close()


if __name__ == "__main__":
    main()
