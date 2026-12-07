"""
Evaluates the trained MobileNetV3Small model on the held-out test split.
"""

import numpy as np
from sklearn.metrics import classification_report, confusion_matrix
import matplotlib.pyplot as plt
from tensorflow import keras

from config import ARTIFACTS_DIR, CLASS_NAMES, MODEL_FILENAME
from train import load_dataset


def evaluate() -> None:
    model_path = ARTIFACTS_DIR / MODEL_FILENAME
    if not model_path.exists():
        raise FileNotFoundError(
            f"Trained model not found at {model_path}. Run `python src/train.py` first."
        )

    model = keras.models.load_model(model_path)
    test_ds = load_dataset("test", shuffle=False)

    y_true = []
    y_pred = []

    for images, labels in test_ds:
        probs = model.predict(images, verbose=0)
        y_true.extend(np.argmax(labels.numpy(), axis=1))
        y_pred.extend(np.argmax(probs, axis=1))

    y_true_arr = np.array(y_true)
    y_pred_arr = np.array(y_pred)

    print("\n=== Test Set Classification Report ===")
    print(
        classification_report(
            y_true_arr,
            y_pred_arr,
            target_names=CLASS_NAMES,
            digits=4,
        )
    )

    cm = confusion_matrix(y_true_arr, y_pred_arr)
    fig, ax = plt.subplots(figsize=(6, 5))
    im = ax.imshow(cm, cmap="Greens")
    ax.set_xticks(range(len(CLASS_NAMES)))
    ax.set_yticks(range(len(CLASS_NAMES)))
    ax.set_xticklabels(CLASS_NAMES)
    ax.set_yticklabels(CLASS_NAMES)
    ax.set_xlabel("Predicted Label")
    ax.set_ylabel("True Label")
    ax.set_title("Confusion Matrix (Test Set)")

    for i in range(len(CLASS_NAMES)):
        for j in range(len(CLASS_NAMES)):
            ax.text(j, i, str(cm[i, j]), ha="center", va="center", color="black")

    fig.colorbar(im, ax=ax)
    fig.tight_layout()
    out_path = ARTIFACTS_DIR / "confusion_matrix.png"
    fig.savefig(out_path, dpi=150)
    print(f"Saved confusion matrix plot to: {out_path}")


if __name__ == "__main__":
    evaluate()
