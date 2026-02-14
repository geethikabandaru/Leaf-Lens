# Plant Identification Model Retraining Guide

To achieve 85%+ confidence in your plant identification system, follow these steps to improve your dataset and retrain your model.

### Case Study: Neem vs. Mango (The "High Confidence Error")

If your system predicts **Mango** with 99% confidence when shown a **Neem** leaf, the model has likely "memorized" simple features (overfitting) or has a biased dataset.

| Feature | Neem (Compound Leaf) | Mango (Single Leaf) |
| :--- | :--- | :--- |
| **Edge** | Serrated/Toothed | Smooth/Entire |
| **Structure** | Many small leaflets on a stem | One long, leathery leaf |
| **Veins** | Less prominent | Prominent central vein |

**Why this happens:**
1.  **Dataset Bias**: If `dataset/mango/` has 1000 images and `dataset/neem/` has 50, the model will "default" to Mango.
2.  **Overfitting**: 99% confidence on a wrong prediction means the model is too rigid. Use **Regularization** (Dropout) and **Augmentation**.
3.  **Missing Context**: If the model only sees single leaves, it misses the "branch" structure that defines Neem.

**Fix**: Ensure Neem images include full branches and diverse backgrounds, not just isolated leaflets.

## 2. Recommended Training Configuration

### Base Model
Use a pretrained model with Transfer Learning. While our current system uses **Xception**, **MobileNetV2** or **EfficientNetB0** are excellent alternatives for better generalization.

```python
import tensorflow as tf

# Example using MobileNetV2
base_model = tf.keras.applications.MobileNetV2(
    input_shape=(224, 224, 3),
    include_top=False,
    weights='imagenet'
)
```

### Data Augmentation
Use `ImageDataGenerator` to prevent the model from memorizing specific images.

```python
from tensorflow.keras.preprocessing.image import ImageDataGenerator

train_datagen = ImageDataGenerator(
    rotation_range=20,
    width_shift_range=0.2,
    height_shift_range=0.2,
    shear_range=0.2,
    zoom_range=0.2,
    horizontal_flip=True,
    fill_mode='nearest',
    brightness_range=[0.8, 1.2]
)
```

## 3. Training & Preprocessing
-   **Epochs**: Train for **30–50 epochs** to allow the model to converge.
-   **Preprocessing Alignment**: **CRITICAL**. The resizing and scaling used in training must match the testing.
    -   Our backend currently uses: `cv2.resize(img, (224,224))` and Xception's scaling.
    -   If you change your training scaling (e.g., from `preprocess_input` to `1/255.0`), you **must** update the `_preprocess` function in `backend/identify.py`.

## 4. Evaluation Metrics
| Metric | Target Value |
| :--- | :--- |
| Training Accuracy | 90%+ |
| Validation Accuracy | 85%+ |
| Prediction Confidence | 85–98% |

---
*Follow these steps to reach the desired accuracy levels. Once you have a new `.h5` file, replace the one in `backend/model/medicinal_plants_xception.h5`.*
