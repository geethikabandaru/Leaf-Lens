from deep_translator import GoogleTranslator
import re

# Language code mapping for deep-translator
LANG_CODE_MAP = {
    'te': 'te',  # Telugu
    'hi': 'hi',  # Hindi
    'ta': 'ta',  # Tamil
    'kn': 'kn',  # Kannada
    'ml': 'ml',  # Malayalam
    'bn': 'bn',  # Bengali
    'gu': 'gu',  # Gujarati
    'pa': 'pa',  # Punjabi
    'pa': 'pa',  # Punjabi
    'mr': 'mr',  # Marathi
    'ur': 'ur',  # Urdu
    'fr': 'fr',  # French
    'es': 'es',  # Spanish
    'de': 'de',  # German
    'zh-cn': 'zh-CN',  # Chinese
    'ja': 'ja',  # Japanese
    'en': 'en',  # English
}

def translate_text(text, target_lang):
    try:
        if not text or not isinstance(text, str) or not text.strip() or target_lang == 'en':
            return text
        
        # Map language code
        lang_code = LANG_CODE_MAP.get(target_lang, target_lang)
        
        # Use deep-translator which is more reliable
        translator = GoogleTranslator(source='en', target=lang_code)
        result = translator.translate(text)
        
        return result
    except Exception as e:
        print(f"[Translation Error] Text: {text}, Lang: {target_lang}, Error: {e}")
        return text


def clean_translated_text(text, target_lang):
    """
    Cleans translated text. 
    Previously this was redundantly re-translating, which caused issues when 
    the input was already a good translation but contained certain keywords.
    """
    if not text or not isinstance(text, str) or target_lang == 'en':
        return text
    
    # Simple whitespace cleaning
    text = text.strip()
    
    # Fix potential issues where the translator might have left [en] markers or similar
    text = re.sub(r'\[[a-zA-Z]{2}\]', '', text)
    
    return text


def translate_plant_info(info, target_lang):
    """Translate plant information to target language. Always returns a dict."""
    try:
        if not info or not isinstance(info, dict) or target_lang == 'en':
            return info if isinstance(info, dict) else {}
    except Exception:
        return {}

    translated_info = {}

    processed_info = info
    # The previous logic replacing 'inal' with 'plant' was corrupting keys like 'medicinal_uses' -> 'medicplant_uses'
    # and likely text content as well. Removing it to preserve data integrity.
    
    # for key, value in info.items():
    #     new_key = key.replace('Inal', 'Plant').replace('inal', 'plant')
    #     ... (removed aggressive replacement)

    try:
        key_labels = {
            "scientific_name": "Scientific Name", 
            "scientificName": "Scientific Name",
            "scientific_label": "Scientific Name",
            "family": "Family",
            "description": "Description",
            "medicinal_uses": "Medicinal Uses",
            "medicinalUses": "Medicinal Uses",
            "mediclidalled_uses": "Medicinal Uses",
            "Mediclidalled Uses": "Medicinal Uses",
            "regions": "Regions",
            "properties": "Properties",
            "Anti-inflammatory": "Anti-inflammatory",
            "Antioxidant": "Antioxidant",
            "Medicinal value": "Medicinal value",
            "Traditional use": "Traditional use",
            "Plant pada value": "Plant pada value",
            "குடுமிப்பட்டு பயன்படுத்தல்": "Traditional use",
            "Mediclidalled Uses": "Medicinal Uses"
        }

        for key, value in processed_info.items():
            # Skip translating local_names
            if key == "local_names":
                translated_info[key] = value
                continue
            
            # Keep the key in English (for frontend sorting consistency)
            # We map standard keys to their display format but DO NOT translate them
            translated_key = key_labels.get(key, key)
            
            # Special handling for Scientific Name: Keep value in English (do not translate)
            # User request: "it displays like this still in english". So we ENABLE translation/transliteration.
            # if key in ["scientific_name", "scientificName", "scientific_label"]:
            #    translated_info[translated_key] = value
            #    continue

            if isinstance(value, str):
                translated_value = translate_text(value, target_lang)
                translated_info[translated_key] = clean_translated_text(translated_value, target_lang)
            elif isinstance(value, list):
                translated_list = []
                for item in value:
                    if isinstance(item, str):
                        translated_item = translate_text(item, target_lang)
                        translated_list.append(clean_translated_text(translated_item, target_lang))
                    else:
                        translated_list.append(item)
                translated_info[translated_key] = translated_list
            elif isinstance(value, dict):
                translated_dict = {}
                for prop_key, prop_value in value.items():
                    # Translate property keys as they are part of the content
                    translated_prop_key = translate_text(prop_key, target_lang)
                    translated_prop_key = clean_translated_text(translated_prop_key, target_lang)
                    
                    if isinstance(prop_value, str):
                        translated_prop_value = translate_text(prop_value, target_lang)
                        translated_dict[translated_prop_key] = clean_translated_text(translated_prop_value, target_lang)
                    else:
                        translated_dict[translated_prop_key] = prop_value
                
                translated_info[translated_key] = translated_dict
            else:
                translated_info[translated_key] = value

    except Exception as e:
        import traceback
        print(f"[Translation Error] Failed to translate plant info: {e}")
        print(f"[Translation Traceback]\n{traceback.format_exc()}")
        # Return original info if translation fails
        return info if isinstance(info, dict) else {}

    try:
        final_info = {}
        for key, value in translated_info.items():
            # Keep original English keys
            final_key = key
            
            if isinstance(value, dict):
                final_dict = {}
                for prop_key, prop_value in value.items():
                    # Keep original property keys too
                    final_prop_key = prop_key
                    
                    if isinstance(prop_value, str):
                        final_dict[final_prop_key] = clean_translated_text(prop_value, target_lang)
                    else:
                        final_dict[final_prop_key] = prop_value
                final_info[final_key] = final_dict
            elif isinstance(value, list):
                final_list = []
                for item in value:
                    if isinstance(item, str):
                        final_list.append(clean_translated_text(item, target_lang))
                    else:
                        final_list.append(item)
                final_info[final_key] = final_list
            elif isinstance(value, str):
                final_info[final_key] = clean_translated_text(value, target_lang)
            else:
                final_info[final_key] = value
        
        # Ensure we return a dict
        if not isinstance(final_info, dict):
            print(f"[Final Cleanup Error] final_info is not a dict: {type(final_info)}")
            return info if isinstance(info, dict) else {}
        
        return final_info
    except Exception as e:
        import traceback
        print(f"[Final Cleanup Error]: {e}")
        print(f"[Final Cleanup Traceback]\n{traceback.format_exc()}")
        # Return original info if cleanup fails
        return info if isinstance(info, dict) else {}
