import requests

url = "http://127.0.0.1:5000/get_plant_details"
data = {"plant_name": "Guduchi", "language": "en"}
response = requests.post(url, data=data)
print(response.status_code)
print(response.json())
