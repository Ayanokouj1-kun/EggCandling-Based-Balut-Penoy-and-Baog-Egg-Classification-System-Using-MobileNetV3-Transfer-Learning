"""
Converts the trained MobileNetV3Small .keras model into a TensorFlow Lite (.tflite)
model and copies it into mobile-app/assets/models/ for offline Android inference.
"""

import shutil
from pathlib import Path

import numpy as np
import tensorflow as tf
from tensorflow import keras

from config import ARTIFACTS_DIR, BASE_DIR, CLASS_INDICES_FILENAME, MODEL_FILENAME

TFLITE_FILENAME = "mobilenetv3_egg_classifier.tflite"
MOBILE_MODELS_DIR = BASE_DIR.parent / "mobile-app" / "assets" / "models"


def export_tflite() -> None:
    keras_path = ARTIFACTS_DIR / MODEL_FILENAME
    if not keras_path.exists():
        raise FileNotFoundError(
            f"Trained model not found at {keras_path}. Run `python src/train.py` first."
        )

    model = keras.models.load_model(keras_path)

    converter = tf.lite.TFLiteConverter.from_keras_model(model)
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    tflite_bytes = converter.convert()

    tflite_path = ARTIFACTS_DIR / TFLITE_FILENAME
    tflite_path.write_bytes(tflite_bytes)
    size_mb = len(tflite_bytes) / (1024 * 1024)
    print(f"Exported TFLite model: {tflite_path} ({size_mb:.2f} MB)")

    # Verify TFLite interpreter input/output shapes with a dummy tensor
    interpreter = tf.lite.Interpreter(model_path=str(tflite_path))
    interpreter.allocate_tensors()
    input_details = interpreter.get_input_details()[0]
    output_details = interpreter.get_output_details()[0]

    dummy = np.zeros(input_details["shape"], dtype=input_details["dtype"])
    interpreter.set_tensor(input_details["index"], dummy)
    interpreter.invoke()
    out = interpreter.get_tensor(output_details["index"])

    print(f"Verified TFLite input:  shape={input_details['shape'].tolist()}, dtype={input_details['dtype'].__name__}")
    print(f"Verified TFLite output: shape={output_details['shape'].tolist()}, sample_sum={float(out.sum()):.4f}")

    # Copy to mobile-app/assets/models/
    MOBILE_MODELS_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copy2(tflite_path, MOBILE_MODELS_DIR / TFLITE_FILENAME)

    indices_path = ARTIFACTS_DIR / CLASS_INDICES_FILENAME
    if indices_path.exists():
        shutil.copy2(indices_path, MOBILE_MODELS_DIR / CLASS_INDICES_FILENAME)

    print(f"Copied TFLite model to: {MOBILE_MODELS_DIR / TFLITE_FILENAME}")


if __name__ == "__main__":
    export_tflite()
