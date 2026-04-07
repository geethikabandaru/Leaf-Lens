import requests

try:
    response = requests.get("http://127.0.0.1:5000/health")
    print(response.status_code)
    print(response.json())
except Exception as e:
    print(e)
