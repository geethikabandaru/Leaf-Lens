# test_identify_api.py
import requests
import os

def test_identify():
    url = "http://127.0.0.1:5000/identify"
    
    # Path to a placeholder image
    image_path = os.path.join("Leaf-Lens", "public", "placeholder.jpg")
    if not os.path.exists(image_path):
        # Create a dummy image if not exists
        from PIL import Image
        img = Image.new('RGB', (224, 224), color = (73, 109, 137))
        img.save("dummy_test.jpg")
        image_path = "dummy_test.jpg"

    files = {
        'image': open(image_path, 'rb')
    }
    data = {
        'language': 'en'
    }
    
    try:
        print(f"Sending request to {url}...")
        response = requests.post(url, files=files, data=data, timeout=180)
        print(f"Status Code: {response.status_code}")
        print("Response Content:")
        print(response.json())
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_identify()
