import requests

def main():
    payload = {
        "message": "test",
        "context": "test",
        "hotel_id": 51
    }
    url = "http://127.0.0.1:5000/api/v1/chat"
    print(f"Sending direct POST request to {url} with payload {payload}")
    try:
        r = requests.post(url, json=payload)
        print("Status:", r.status_code)
        print("Headers:", dict(r.headers))
        print("Body:", r.text)
    except Exception as e:
        print("Failed:", e)

if __name__ == "__main__":
    main()
