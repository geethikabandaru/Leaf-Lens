# debug_identify.py
import os
import sys
from dotenv import load_dotenv

# Add parent dir to path if needed
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from identify import predict_plant, CLASS_LABELS
    print("✅ Successfully imported predict_plant")
except Exception as e:
    print(f"❌ Failed to import identify: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

def test_on_dummy():
    # Use a dummy image if exists, or just try to load model
    print("\n--- Testing Model Loading ---")
    try:
        from identify import _load_model_if_needed
        _load_model_if_needed()
        print("✅ Model loaded successfully")
    except Exception as e:
        print(f"❌ Model loading failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    load_dotenv()
    test_on_dummy()
    print("\nClass Labels count:", len(CLASS_LABELS))
    print("First 5 labels:", CLASS_LABELS[:5])
