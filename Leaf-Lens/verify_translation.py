import sys
import os
import json

# Add backend directory to path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

try:
    from translate import translate_plant_info
    
    test_info = {
        "scientific_name": "Azadirachta indica",
        "family": "Meliaceae",
        "description": "Neem is a medicinal plant known for its antibacterial properties.",
        "medicinal_uses": ["Skin diseases", "Diabetes", "Fever"],
        "properties": {
            "Anti-inflammatory": "High",
            "Antioxidant": "Medium"
        }
    }
    
    languages = ['zh-cn', 'ja', 'de']
    
    print("Testing Backend Translation Logic...")
    print("-" * 30)
    
    for lang in languages:
        print(f"\nTarget Language: {lang}")
        translated = translate_plant_info(test_info, lang)
        
        # Check if headers are preserved but content is translated
        # Note: In our current implementation, we map keys in translate_plant_info
        print(f"Result Keys: {list(translated.keys())}")
        
        # Verify a specific translated property
        prop_key = list(translated.get("Properties", {}).keys())[0] if "Properties" in translated else "Unknown"
        print(f"Sample Property Translation: {prop_key}")
        
    print("\nVerification Complete!")

except Exception as e:
    print(f"Verification Failed: {e}")
    import traceback
    traceback.print_exc()
