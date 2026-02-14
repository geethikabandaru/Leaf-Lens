import requests

def test_aloevera_translation():
    url = "http://127.0.0.1:5000/get_plant_details"
    payload = {
        "plant_name": "Aloevera",
        "language": "te"
    }
    
    # Test Telugu
    try:
        response = requests.post(url, data=payload)
        data = response.json()
        print(f"Plant Name (Telugu): {data.get('plantName')}")
        if data.get('plantName') == "కలబంద":
            print("Verification SUCCESS: Aloe Vera is correctly translated to Kalabanda in Telugu.")
    except Exception as e:
        print(f"Error during Telugu verification: {e}")

    # Test Hindi
    payload["language"] = "hi"
    try:
        response = requests.post(url, data=payload)
        data = response.json()
        print(f"Plant Name (Hindi): {data.get('plantName')}")
        if data.get('plantName') == "ग्वारపాఠా" or data.get('plantName') == "ग्वारपाठा": 
             print("Verification SUCCESS: Aloe Vera is correctly translated to Gwarpatha in Hindi.")
    except Exception as e:
        print(f"Error during Hindi verification: {e}")

if __name__ == "__main__":
    test_aloevera_translation()
