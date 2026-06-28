import urllib.request
import json

def main():
    url = "http://127.0.0.1:5002/api/v1/chat"
    payload = {
        "message": "Hiện tại khách sạn có bao nhiêu đánh giá tiêu cực",
        "hotel_id": "9086",
        "session_id": "diagnostic-session-neg"
    }
    
    headers = {
        "Content-Type": "application/json"
    }
    
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode(),
        headers=headers,
        method="POST"
    )
    
    try:
        print("Sending request to FastAPI...")
        with urllib.request.urlopen(req, timeout=10.0) as response:
            print("Status:", response.status)
            print("Response:", response.read().decode())
    except urllib.error.HTTPError as e:
        print("HTTP Error Status:", e.code)
        print("HTTP Error Body:", e.read().decode())
    except Exception as e:
        print("Error:", e)

if __name__ == "__main__":
    main()
