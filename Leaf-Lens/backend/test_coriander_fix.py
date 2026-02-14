import os
import json

def test_coriander_lookup():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_path = os.path.join(base_dir, "data", "plant_data.json")
    
    print(f"Checking {data_path}...")
    
    if not os.path.exists(data_path):
        print("Error: plant_data.json not found")
        return
        
    with open(data_path, "r", encoding="utf-8") as f:
        data = json.load(f)
        
    if "Coriander" in data:
        print("Success: 'Coriander' found in database.")
        info = data["Coriander"]
        print(f"Scientific Name: {info.get('scientific_name')}")
        print(f"Local Names: {info.get('local_names')}")
        
        if "te" in info.get('local_names', {}):
            print(f"Telugu Name check: {info['local_names']['te']}")
        else:
            print("Error: Telugu name missing.")
    else:
        print("Error: 'Coriander' NOT found in database.")

    if "Coriender" in data:
        print("Warning: Old typo 'Coriender' still exists in database.")
    else:
        print("Cleanup check: 'Coriender' removed successfully.")

if __name__ == "__main__":
    test_coriander_lookup()
