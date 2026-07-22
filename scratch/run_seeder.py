import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))

from src.services.db_service import DBService
from src.services.embedding import embed_texts

def main():
    conn = DBService.get_connection()
    if not conn:
        print("No database connection")
        return
        
    try:
        cursor = conn.cursor()
        
        # Get a valid organization
        cursor.execute("SELECT id FROM organizations LIMIT 1;")
        org_row = cursor.fetchone()
        if not org_row:
            print("No organization found! Creating dummy organization...")
            cursor.execute("INSERT INTO organizations (name) VALUES ('Dummy Org') RETURNING id;")
            org_id = cursor.fetchone()[0]
        else:
            org_id = org_row[0]
            
        print("Using organization_id:", org_id)
        
        # Check if hotel with ID 1 exists
        cursor.execute("SELECT id FROM hotels WHERE id = 1;")
        hotel_row = cursor.fetchone()
        if not hotel_row:
            print("Creating Seaside Demo Hotel with ID 1...")
            # We must override identity default to specify ID=1
            cursor.execute(
                "INSERT INTO hotels (id, organization_id, name, city, country, status) VALUES (1, %s, 'Seaside Demo Hotel', 'Danang', 'Vietnam', 'active');",
                (org_id,)
            )
        else:
            print("Hotel with ID 1 already exists.")
            
        # Get a valid platform
        cursor.execute("SELECT id FROM platforms LIMIT 1;")
        plat_row = cursor.fetchone()
        if not plat_row:
            print("Creating dummy platform...")
            cursor.execute("INSERT INTO platforms (name) VALUES ('TripAdvisor') RETURNING id;")
            plat_id = cursor.fetchone()[0]
        else:
            plat_id = plat_row[0]
        print("Using platform_id:", plat_id)
        
        # Delete existing mock rows first to avoid primary key conflict
        cursor.execute("DELETE FROM sentiment_results WHERE review_aspect_id IN (SELECT id FROM review_aspects WHERE review_id IN (999001, 999002));")
        cursor.execute("DELETE FROM review_aspects WHERE review_id IN (999001, 999002);")
        cursor.execute("DELETE FROM review_embeddings WHERE review_id IN (999001, 999002);")
        cursor.execute("DELETE FROM reviews WHERE id IN (999001, 999002);")
        
        # Insert reviews
        rev1_text = "Phòng số 402 ở đây cách âm quá tệ! Tôi không thể ngủ nổi vì tiếng ồn điều hòa từ phòng bên cạnh kêu rất to. Tuy nhiên vị trí ngay bãi biển rất đẹp và bạn nhân viên dọn phòng tên Nguyễn Văn An rất nhiệt tình hỗ trợ. Số điện thoại của tôi là 0912345678 nếu quản lý muốn gọi lại hỏi thêm."
        cursor.execute(
            """
            INSERT INTO reviews (id, hotel_id, platform_id, review_text, normalized_rating, author_name, review_date)
            VALUES (999001, 1, %s, %s, 8.0, 'Guest 402', '2026-06-20');
            """,
            (plat_id, rev1_text)
        )
        
        rev2_text = "Chúng tôi đã phải chờ check-in hơn 1 tiếng đồng hồ ở sảnh. Lễ tân giải quyết thủ tục quá lề mề, không một lời xin lỗi. Đồ ăn buffet sáng nguội lạnh và nghèo nàn, không xứng đáng số tiền 4 triệu một đêm."
        cursor.execute(
            """
            INSERT INTO reviews (id, hotel_id, platform_id, review_text, normalized_rating, author_name, review_date)
            VALUES (999002, 1, %s, %s, 4.0, 'Guest Waiting', '2026-06-21');
            """,
            (plat_id, rev2_text)
        )
        
        # Map aspect names in json to database aspect IDs
        aspects_map = {
            "Room.Amenities": 1,
            "Service.Staff": 2,
            "Location.Transportation": 5,
            "Food.Beverage": 3
        }
        
        # Insert review aspects and sentiment results for rev 1
        for asp_name in ["Room.Amenities", "Service.Staff", "Location.Transportation"]:
            asp_id = aspects_map[asp_name]
            cursor.execute(
                "INSERT INTO review_aspects (review_id, aspect_id) VALUES (999001, %s) RETURNING id;",
                (asp_id,)
            )
            ra_id = cursor.fetchone()[0]
            cursor.execute(
                """
                INSERT INTO sentiment_results (review_aspect_id, sentiment_label, sentiment_score, reason)
                VALUES (%s, 'positive', 0.7, 'Tuy nhiên vị trí ngay bãi biển rất đẹp và bạn nhân viên dọn phòng tên Nguyễn Văn An rất nhiệt tình hỗ trợ');
                """,
                (ra_id,)
            )
            
        # rev 2: Room.Amenities, Food.Beverage
        for asp_name, sent, score, reason in [
            ("Room.Amenities", "negative", -0.7, "Chúng tôi đã phải chờ check-in hơn 1 tiếng đồng hồ ở sảnh"),
            ("Food.Beverage", "negative", -0.7, "Đồ ăn buffet sáng nguội lạnh và nghèo nàn, không xứng đáng số tiền 4 triệu một đêm")
        ]:
            asp_id = aspects_map[asp_name]
            cursor.execute(
                "INSERT INTO review_aspects (review_id, aspect_id) VALUES (999002, %s) RETURNING id;",
                (asp_id,)
            )
            ra_id = cursor.fetchone()[0]
            cursor.execute(
                """
                INSERT INTO sentiment_results (review_aspect_id, sentiment_label, sentiment_score, reason)
                VALUES (%s, %s, %s, %s);
                """,
                (ra_id, sent, score, reason)
            )
            
        # Compute and insert embeddings for these mock reviews
        print("Generating embeddings for mock reviews...")
        _, _, vectors = embed_texts([rev1_text, rev2_text])
        for r_id, vector in zip([999001, 999002], vectors):
            vector_str = "[" + ",".join(map(str, vector)) + "]"
            cursor.execute(
                """
                INSERT INTO review_embeddings (review_id, embedding_model, embedding)
                VALUES (%s, 'paraphrase-multilingual-MiniLM', %s::vector);
                """,
                (r_id, vector_str)
            )
            
        conn.commit()
        print("Mock reviews and hotel ID 1 successfully seeded to Postgres!")
        cursor.close()
    except Exception as e:
        print("Error:", e)
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    main()
