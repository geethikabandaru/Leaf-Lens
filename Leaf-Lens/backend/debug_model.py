
import os
import numpy as np
import tensorflow as tf
from tensorflow.keras.preprocessing import image

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model", "medicinal_plants_xception.h5")

CLASS_LABELS = [
    "Aloevera", "Amla", "Amruta_Balli", "Arali", "Ashoka", "Astma_weed", "Badipala", "Balloon_Vine", "Bamboo", "Beans",
    "Betel", "Brahmi", "Bringaraja", "camphor", "Caricature", "Castor", "Catharanthus", "Chakte", "Chilly",
    "Citron lime (herelikai)", "Coffee", "Common rue(naagdalli)", "Coriander", "Curry_Leaf", "Doddapatre",
    "Drumstick", "Ekka", "Eucalyptus", "Ganigale", "Ganike", "Gasagase", "Ginger", "Globe Amarnath", "Guava", "Henna",
    "Hibiscus", "Honge", "Insulin", "Jackfruit", "Jasmine", "kamakasturi", "Kambajala", "Kasambruga", "kepala",
    "Kohlrabi", "Lantana", "Lemon", "Lemon_grass", "Malabar_Nut", "Malabar_Spinach", "Mango", "Marigold", "Mint",
    "Neem", "Nelavembu", "Nerale", "Nooni", "Onion", "Padri", "Palak(Spinach)", "Pappaya", "Parijatha", "Pea",
    "Pepper", "Pomegranate", "Pumpkin", "Raddish", "Rose", "Sampige", "Sapota", "Seethaashoka", "Seethapala",
    "Spinach1", "Tamarind", "Taro", "Tecoma", "Thumbe", "Tomato", "Tulasi", "Turmeric", "Nandivardanam"
]

def test_prediction(img_path):
    print(f"Testing image: {img_path}")
    if not os.path.exists(MODEL_PATH):
        print("Model file not found!")
        return

    print("Loading model...")
    model = tf.keras.models.load_model(MODEL_PATH, compile=False, safe_mode=False)
    
    print("Preprocessing...")
    img = image.load_img(img_path, target_size=(224, 224))
    arr = image.img_to_array(img).astype("float32") / 255.0
    batch = np.expand_dims(arr, axis=0)
    
    print("Predicting...")
    preds = model.predict(batch)
    
    top_indices = np.argsort(preds[0])[-5:][::-1]
    print("\nTop Matches:")
    for idx in top_indices:
        print(f"{CLASS_LABELS[idx]}: {preds[0][idx]:.4f}")

if __name__ == "__main__":
    # Find an image to test with
    test_img = r"C:/Users/geeth/.gemini/antigravity/brain/07f844ad-f55f-4b39-806f-fb8bbcdb7556/uploaded_media_1769591496280.png"
    if os.path.exists(test_img):
        test_prediction(test_img)
    else:
        print(f"Test image not found: {test_img}")
