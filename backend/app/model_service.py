"""
Loads the exported MobileNetV3Small Keras model and runs inference.
"""

import json
from typing import Any, Dict

import numpy as np
from tensorflow import keras

from app.config import settings

DEFAULT_CLASSES = ["Balut", "Penoy", "Baog"]


class ModelService:
    def __init__(self) -> None:
        self.model: Any = None
        self.class_names: list[str] = DEFAULT_CLASSES
        self.load()

    def load(self) -> None:
        if settings.class_indices_path.exists():
            with open(settings.class_indices_path, "r", encoding="utf-8") as f:
                raw_map = json.load(f)
                self.class_names = [
                    raw_map[str(i)] for i in sorted(map(int, raw_map.keys()))
                ]

        if settings.model_path.exists():
            self.model = keras.models.load_model(settings.model_path)
        else:
            self.model = None

    @property
    def is_loaded(self) -> bool:
        return self.model is not None

    def predict(self, batch_tensor: np.ndarray) -> Dict[str, Any]:
        if self.model is None:
            raise RuntimeError(
                f"Model file not found at {settings.model_path}. "
                "Train the model in ai-model/ first."
            )

        probs = self.model.predict(batch_tensor, verbose=0)[0]
        probabilities = {
            name: float(round(float(probs[idx]), 6))
            for idx, name in enumerate(self.class_names)
        }
        top_idx = int(np.argmax(probs))
        predicted_class = self.class_names[top_idx]
        confidence = float(round(float(probs[top_idx]), 6))

        return {
            "predictedClass": predicted_class,
            "probabilities": probabilities,
            "confidence": confidence,
        }


model_service = ModelService()
