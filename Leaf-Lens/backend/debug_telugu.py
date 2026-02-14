# -*- coding: utf-8 -*-
from gtts import gTTS
import os

telugu_text = "నమస్కారం. ఇది తెలుగులో పరీక్ష." # "Namaskaram. This is a test in Telugu."

try:
    print(f"Testing gTTS with Telugu: {telugu_text}")
    tts = gTTS(text=telugu_text, lang="te")
    tts.save("test_telugu.mp3")
    
    size = os.path.getsize("test_telugu.mp3")
    print(f"Success! Saved test_telugu.mp3. Size: {size} bytes")
    
    # Check if we can read it back
    with open("test_telugu.mp3", "rb") as f:
        data = f.read()
        print(f"Read {len(data)} bytes back.")
        
    # Clean up
    os.remove("test_telugu.mp3")
    print("Test passed.")
    
except Exception as e:
    print(f"Error: {e}")
