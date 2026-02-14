import os
import sys
import json

# Add backend to path to import identify
backend_path = os.path.dirname(os.path.abspath(__file__))
sys.path.append(backend_path)

from identify import predict_plant

def test_image_identification(image_path):
    print(f"Testing image: {image_path}")
    if not os.path.exists(image_path):
        print(f"Error: Image not found at {image_path}")
        return

    try:
        label, confidence, info, top_matches = predict_plant(image_path)
        print(f"Result Label: {label}")
        print(f"Confidence: {confidence:.2%}")
        
        # Check if info exists in database
        data_path = os.path.join(backend_path, "data", "plant_data.json")
        with open(data_path, "r", encoding="utf-8") as f:
            data = json.load(f)
            
        if label in data:
            print(f"Success: {label} properties found in database.")
            # print(json.dumps(data[label], indent=2))
        else:
            print(f"Error: Properties for {label} NOT found in database.")
            print(f"Available keys (first 10): {list(data.keys())[:10]}")
            
    except Exception as e:
        import traceback
        print(f"Error during identification: {e}")
        traceback.print_exc()

if __name__ == "__main__":
    # Path provided in additional metadata
    img_path = r"C:/Users/geeth/.gemini/antigravity/brain/tempmediaStorage/media__1770791129529.jpg"
    test_image_identification(img_path)
