from gtts import gTTS
import base64
import tempfile
import os
import uuid

SUPPORTED_LANGUAGES = {
    'af', 'sq', 'ar', 'hy', 'bn', 'bs', 'ca', 'hr', 'cs', 'da', 'nl', 'en', 'eo',
    'et', 'tl', 'fi', 'fr', 'de', 'el', 'gu', 'hi', 'hu', 'is', 'id', 'it', 'ja',
    'jw', 'kn', 'km', 'ko', 'la', 'lv', 'lt', 'mk', 'ml', 'mr', 'my', 'ne', 'no',
    'pl', 'pt', 'pa', 'ro', 'ru', 'sr', 'si', 'sk', 'sl', 'es', 'su', 'sw', 'sv',
    'ta', 'te', 'th', 'tr', 'uk', 'ur', 'vi', 'cy', 'zh-CN', 'zh-TW', 'zu'
}

from deep_translator import GoogleTranslator

PREFERRED_ORDER = [
    'Plant Name',
    'description',
    'scientific_name',
    'family',
    'medicinal_uses',
    'properties',
    'regions'
]

# Simple mapping for deep-translator language codes
LANG_CODE_MAP = {
    'te': 'te',  'hi': 'hi',  'ta': 'ta',  'kn': 'kn',  'ml': 'ml',
    'bn': 'bn',  'gu': 'gu',  'pa': 'pa',  'mr': 'mr',  'ur': 'ur',
    'fr': 'fr',  'es': 'es',  'de': 'de',  'zh-cn': 'zh-CN', 'ja': 'ja', 'en': 'en'
}

def build_tts_content(info, lang='en'):
    
    if not info or not isinstance(info, dict):
        return ""

    parts = []
    
    # Helper to translate text using deep_translator
    def translate_key_text(text, target_lang):
        if target_lang == 'en':
            return text
        try:
            lang_code = LANG_CODE_MAP.get(target_lang, target_lang)
            return GoogleTranslator(source='en', target=lang_code).translate(text)
        except:
            return text

    # Helper to process a single key-value pair
    def process_item(key, value):
        if not value:
            return None
            
        clean_key = key.replace('_', ' ').replace('-', ' ').title()
        
        # Translate key if needed
        spoken_key = translate_key_text(clean_key, lang)
        
        if key == 'description':
            return f"{value}"  # Read description directly without prefix
            
        if isinstance(value, str) and value.strip():
            return f"{spoken_key}: {value}."
            
        elif isinstance(value, list):
            items = ', '.join(str(v) for v in value if v)
            if items:
                return f"{spoken_key}: {items}."
                
        elif isinstance(value, dict):
            items = []
            for k, v in value.items():
                if k and v:
                    clean_sub_key = k.replace('_', ' ').title()
                    # Properties keys (sub-keys) are usually already translated by translate.py 
                    # if they were keys of the 'properties' dict.
                    # But if translate.py exempted them, we might need translation.
                    # Assuming translate.py handles property keys translation as planned.
                    items.append(f"{clean_sub_key} is {v}")
            
            if items:
                return f"{spoken_key}: {', '.join(items)}."
        
        return None

    # 1. Process preferred keys in order
    for key in PREFERRED_ORDER:
        if key in info:
            text = process_item(key, info[key])
            if text:
                parts.append(text)

    # 2. Process remaining keys
    for key, value in info.items():
        # Skip already processed keys and local_names
        if key in PREFERRED_ORDER or key == 'local_names':
            continue
            
        text = process_item(key, value)
        if text:
            parts.append(text)

    return ' '.join(parts)


def generate_tts(text_or_info, lang='en', is_full_info=False):
    
    try:
        lang = lang.lower().strip()
        
        # Map language codes to gTTS format
        language_mapping = {
            'zh-cn': 'zh-CN',
            'zh-tw': 'zh-TW',
            'pt-br': 'pt',
            'pt-pt': 'pt',
        }
        
        lang = language_mapping.get(lang, lang)
        
        if lang not in SUPPORTED_LANGUAGES:
            print(f"[TTS Warning] Unsupported language code: {lang}. Defaulting to 'en'.")
            lang = 'en'

        if is_full_info and isinstance(text_or_info, dict):
            text = build_tts_content(text_or_info, lang)
        else:
            text = str(text_or_info)

        if not text.strip():
            print("[TTS Info] Empty text received. Skipping generation.")
            return ''

        if len(text) > 5000:
            print("[TTS Info] Truncating text to 5000 characters.")
            text = text[:5000]

        tts = gTTS(text=text, lang=lang)

        # Fix for Windows file locking: use local temp directory
        temp_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'temp_audio')
        os.makedirs(temp_dir, exist_ok=True)
        
        filename = f"{uuid.uuid4()}.mp3"
        temp_path = os.path.join(temp_dir, filename)

        try:
            tts.save(temp_path)
            print(f"[TTS] Successfully saved audio file for lang '{lang}'")
        except Exception as save_error:
            print(f"[TTS Save Error] Failed to save audio file for lang '{lang}': {save_error}")
            return ''

        # Check if file was created and has content
        if not os.path.exists(temp_path) or os.path.getsize(temp_path) == 0:
            print(f"[TTS Error] Audio file was not created or is empty for lang '{lang}'")
            return ''

        try:
            with open(temp_path, 'rb') as audio_file:
                audio_data = audio_file.read()
                encoded_audio = base64.b64encode(audio_data).decode('utf-8')
        except Exception as read_error:
            print(f"[TTS Read Error] Failed to read audio file for lang '{lang}': {read_error}")
            return ''
        
        # Clean up temp file
        try:
            os.remove(temp_path)
        except Exception as e:
            print(f"[TTS Warning] Could not remove temp file: {e}")
        
        if not encoded_audio or len(encoded_audio) < 100:
            print(f"[TTS Error] Generated audio is too short or empty (length: {len(encoded_audio)})")
            # Try fallback to English if the target language failed
            if lang != 'en':
                print(f"[TTS] Trying fallback to English for failed language '{lang}'")
                return generate_tts(text_or_info, 'en', is_full_info)
            return ''
        
        print(f"[TTS] Successfully generated audio (base64 length: {len(encoded_audio)})")
        return encoded_audio

    except Exception as e:
        print(f"[TTS Error] Failed to generate audio for language '{lang}' with text: {text[:100]}...")
        print(f"[TTS Error Details] {e}")
        return ''
