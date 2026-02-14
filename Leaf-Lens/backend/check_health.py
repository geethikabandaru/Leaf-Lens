import requests

try:
    response = requests.get("http://localhost:5000/health")
    print(response.status_code)
    print(response.json())
except Exception as e:
    print(e)
