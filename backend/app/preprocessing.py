"""
Image validation and preprocessing for MobileNetV3Small inference.
"""

import io
import numpy as np
from PIL import Image, UnidentifiedImageError

TARGET_SIZE = (224, 224)

INVALID_CANDLING_MESSAGE = (
    "The photo provided is not a valid candled egg image. "
    "Please place the duck egg over a candling light in a dim environment and capture a centered photo."
)


def validate_candling_image(arr: np.ndarray) -> None:
    """
    Rejects non-candling photos (blank frames or bright/ambient scenes)
    before running the 3-class classifier.
    """
    overall_mean = float(np.mean(arr))
    overall_std = float(np.std(arr))

    if overall_mean < 3.0 or overall_std < 4.0:
        raise ValueError(
            "No illuminated egg detected. Please turn on the candling light, center the egg in the frame, and try again."
        )

    border_top = arr[:20, :, :]
    border_bottom = arr[-20:, :, :]
    border_left = arr[:, :20, :]
    border_right = arr[:, -20:, :]
    border_mean = float(
        np.mean(
            np.concatenate(
                [
                    border_top.reshape(-1, 3),
                    border_bottom.reshape(-1, 3),
                    border_left.reshape(-1, 3),
                    border_right.reshape(-1, 3),
                ],
                axis=0,
            )
        )
    )

    if overall_mean > 105.0 or border_mean > 75.0:
        raise ValueError(INVALID_CANDLING_MESSAGE)


def preprocess_image_bytes(image_bytes: bytes) -> np.ndarray:
    """
    Center-crops and converts raw uploaded image bytes into a (1, 224, 224, 3) float32 tensor.
    Note: MobileNetV3Small model built in ai-model/src/train.py includes
    `mobilenet_v3.preprocess_input` inside the model graph, so pixel values
    remain in [0, 255] float32.
    """
    if not image_bytes:
        raise ValueError("Uploaded file is empty.")

    try:
        with Image.open(io.BytesIO(image_bytes)) as img:
            rgb_img = img.convert("RGB")
            w, h = rgb_img.size
            crop_size = min(w, h)
            left = (w - crop_size) // 2
            top = (h - crop_size) // 2
            cropped = rgb_img.crop((left, top, left + crop_size, top + crop_size))
            resized = cropped.resize(TARGET_SIZE, Image.Resampling.BILINEAR)
            arr = np.asarray(resized, dtype=np.float32)
    except UnidentifiedImageError as exc:
        raise ValueError("Unsupported or corrupted image file.") from exc

    validate_candling_image(arr)
    return np.expand_dims(arr, axis=0)
