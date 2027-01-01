"""
Two-stage MobileNetV3Small transfer learning pipeline for Balut, Penoy, and Baog.
"""

import json
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers

from config import (
    ARTIFACTS_DIR,
    BATCH_SIZE,
    CLASS_INDICES_FILENAME,
    CLASS_NAMES,
    FINE_TUNE_AT_LAYER,
    FINE_TUNE_EPOCHS,
    FINE_TUNE_LR,
    IMAGE_SIZE,
    INITIAL_EPOCHS,
    INITIAL_LR,
    MODEL_FILENAME,
    NUM_CLASSES,
    SEED,
    SPLIT_DATA_DIR,
)


def load_dataset(split: str, shuffle: bool) -> tf.data.Dataset:
    split_dir = SPLIT_DATA_DIR / split
    if not split_dir.exists():
        raise FileNotFoundError(
            f"Missing split directory: {split_dir}. Run `python src/preprocess.py` first."
        )

    ds = keras.utils.image_dataset_from_directory(
        split_dir,
        labels="inferred",
        label_mode="categorical",
        class_names=CLASS_NAMES,
        image_size=IMAGE_SIZE,
        batch_size=BATCH_SIZE,
        shuffle=shuffle,
        seed=SEED,
    )
    return ds.prefetch(buffer_size=tf.data.AUTOTUNE)


def compute_class_weights() -> dict[int, float]:
    counts = []
    for cls_name in CLASS_NAMES:
        cls_dir = SPLIT_DATA_DIR / "train" / cls_name
        counts.append(max(1, len(list(cls_dir.glob("*")))))
    total = sum(counts)
    return {
        idx: min(6.0, total / (NUM_CLASSES * count))
        for idx, count in enumerate(counts)
    }


def build_model() -> tuple[keras.Model, keras.Model]:
    augmentation = keras.Sequential(
        [
            layers.RandomFlip("horizontal"),
            layers.RandomRotation(0.08),
            layers.RandomZoom(0.1),
            layers.RandomContrast(0.12),
        ],
        name="candling_augmentation",
    )

    base_model = keras.applications.MobileNetV3Small(
        input_shape=(*IMAGE_SIZE, 3),
        include_top=False,
        weights="imagenet",
    )
    base_model.trainable = False

    inputs = keras.Input(shape=(*IMAGE_SIZE, 3), name="egg_image")
    x = augmentation(inputs)
    x = keras.applications.mobilenet_v3.preprocess_input(x)
    x = base_model(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.3)(x)
    outputs = layers.Dense(NUM_CLASSES, activation="softmax", name="predictions")(x)

    model = keras.Model(inputs, outputs, name="mobilenetv3_egg_classifier")
    return model, base_model


def train() -> None:
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    train_ds = load_dataset("train", shuffle=True)
    val_ds = load_dataset("val", shuffle=False)
    class_weights = compute_class_weights()
    print(f"Using class weights: {class_weights}")

    model, base_model = build_model()
    model_path = ARTIFACTS_DIR / MODEL_FILENAME

    callbacks = [
        keras.callbacks.EarlyStopping(
            monitor="val_loss",
            patience=5,
            restore_best_weights=True,
        ),
        keras.callbacks.ModelCheckpoint(
            filepath=str(model_path),
            monitor="val_accuracy",
            save_best_only=True,
        ),
    ]

    # Stage 1: Train classification head
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=INITIAL_LR),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    print("\n--- Stage 1: Feature Extraction ---")
    model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=INITIAL_EPOCHS,
        callbacks=callbacks,
        class_weight=class_weights,
    )

    # Stage 2: Fine-tune top MobileNetV3Small layers
    base_model.trainable = True
    for layer in base_model.layers[:FINE_TUNE_AT_LAYER]:
        layer.trainable = False

    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=FINE_TUNE_LR),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    print("\n--- Stage 2: Fine-Tuning ---")
    model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=FINE_TUNE_EPOCHS,
        callbacks=callbacks,
        class_weight=class_weights,
    )

    class_map = {str(idx): name for idx, name in enumerate(CLASS_NAMES)}
    with open(ARTIFACTS_DIR / CLASS_INDICES_FILENAME, "w", encoding="utf-8") as f:
        json.dump(class_map, f, indent=2)

    print(f"\nSaved best model to: {model_path}")


if __name__ == "__main__":
    train()
