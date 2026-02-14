import sys
import traceback
import os

print(f"Python version: {sys.version}")
print(f"CWD: {os.getcwd()}")
print(f"Path: {sys.path}")

try:
    print("Attempting to import identify...")
    import identify
    print("Successfully imported identify!")
    from identify import predict_plant
    print("Successfully imported predict_plant from identify!")
except Exception:
    print("Failed to import identify:")
    traceback.print_exc()
