from gtts import gTTS
import os

try:
    print("Testing gTTS...")
    tts = gTTS(text="Hello, this is a test.", lang="en")
    tts.save("test_audio.mp3")
    print("Success! Saved test_audio.mp3")
    print("File size:", os.path.getsize("test_audio.mp3"))
    os.remove("test_audio.mp3")
except Exception as e:
    print("Error:", e)
