import requests
import json

url = 'http://127.0.0.1:5000/tts'
payload = {
    'text': 'Hello world',
    'language': 'en'
}

try:
    response = requests.post(url, json=payload, timeout=10)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text[:200]}")
    
    if response.status_code == 200:
        data = response.json()
        if 'audioBase64' in data:
            print(f"Audio generated successfully (length: {len(data['audioBase64'])})")
        else:
            print("No audioBase64 in response")
    else:
        print(f"Error: {response.json()}")
except Exception as e:
    print(f"Error: {str(e)}")
