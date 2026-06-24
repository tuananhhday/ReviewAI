import requests
import json

def test():
    # 1. Log in
    login_url = "http://localhost:3005/api/auth/login"
    login_payload = {
        "email": "admin@ai20k.com",
        "password": "123456"
    }
    
    print(f"Logging in to {login_url}...")
    try:
        r = requests.post(login_url, json=login_payload)
        r.raise_for_status()
        token = r.json().get("accessToken")
        print("Login successful! Token acquired.")
    except Exception as e:
        print(f"Login failed: {e}")
        if 'r' in locals():
            print(f"Response: {r.text}")
        return

    # 2. Ask assistant
    ask_url = "http://localhost:3005/api/chat/hotels/51/ask"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    chat_payload = {
        "question": "Cho tôi hỏi hiện tại bạn có dữ liệu của bao nhiêu khách sạn và có tổng cộng bao nhiêu review"
    }

    print(f"Querying chatbot assistant at {ask_url}...")
    try:
        r = requests.post(ask_url, json=chat_payload, headers=headers)
        print(f"Status Code: {r.status_code}")
        print("Response Body:")
        print(json.dumps(r.json(), indent=2, ensure_ascii=False))
    except Exception as e:
        print(f"Chat request failed: {e}")
        if 'r' in locals():
            print(f"Response: {r.text}")

if __name__ == "__main__":
    test()
