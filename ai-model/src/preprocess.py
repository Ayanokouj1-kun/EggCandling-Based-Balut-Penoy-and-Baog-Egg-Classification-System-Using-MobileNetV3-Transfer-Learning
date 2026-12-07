"""
Dataset validation and stratified train/val/test splitting script.

Expected input layout:
  ai-model/data/raw/
    Fertile/    -> mapped to Balut
    Infertile/  -> mapped to Penoy
    Abnormal/   -> mapped to Baog
"""

import shutil
from pathlib import Path
from typing import List, Tuple

from PIL import Image
from sklearn.model_selection import train_test_split

from config import (
    IMAGE_SIZE,
    RAW_CLASS_MAP,
    RAW_DATA_DIR,
    SEED,
    SPLIT_DATA_DIR,
    TEST_RATIO,
    TRAIN_RATIO,
    VAL_RATIO,
)

VALID_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}


def collect_valid_images(raw_dir: Path) -> List[Tuple[Path, str]]:
    samples: List[Tuple[Path, str]] = []
    existing_dirs = {p.name.lower(): p for p in raw_dir.iterdir() if p.is_dir()}

    for raw_folder, target_class in RAW_CLASS_MAP.items():
        class_dir = existing_dirs.get(raw_folder.lower())
        if class_dir is None:
            raise FileNotFoundError(
                f"Missing raw dataset folder '{raw_folder}' in {raw_dir}. "
                f"Expected folders: {list(RAW_CLASS_MAP.keys())}."
            )
        for path in class_dir.iterdir():
            if path.is_file() and path.suffix.lower() in VALID_EXTENSIONS:
                try:
                    with Image.open(path) as img:
                        img.verify()
                    samples.append((path, target_class))
                except Exception as exc:
                    print(f"[SKIP] Corrupted image {path.name}: {exc}")
    return samples


def save_resized_rgb(src: Path, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as img:
        rgb = img.convert("RGB").resize(IMAGE_SIZE, Image.Resampling.BILINEAR)
        rgb.save(dst.with_suffix(".jpg"), format="JPEG", quality=95)


def prepare_splits() -> None:
    if abs((TRAIN_RATIO + VAL_RATIO + TEST_RATIO) - 1.0) > 1e-6:
        raise ValueError("Split ratios must sum to 1.0")

    samples = collect_valid_images(RAW_DATA_DIR)
    if not samples:
        raise RuntimeError(f"No valid images found in {RAW_DATA_DIR}")

    paths = [s[0] for s in samples]
    labels = [s[1] for s in samples]

    x_train, x_temp, y_train, y_temp = train_test_split(
        paths,
        labels,
        test_size=(1.0 - TRAIN_RATIO),
        stratify=labels,
        random_state=SEED,
    )

    relative_test = TEST_RATIO / (VAL_RATIO + TEST_RATIO)
    x_val, x_test, y_val, y_test = train_test_split(
        x_temp,
        y_temp,
        test_size=relative_test,
        stratify=y_temp,
        random_state=SEED,
    )

    if SPLIT_DATA_DIR.exists():
        shutil.rmtree(SPLIT_DATA_DIR)

    splits = {
        "train": list(zip(x_train, y_train)),
        "val": list(zip(x_val, y_val)),
        "test": list(zip(x_test, y_test)),
    }

    for split_name, items in splits.items():
        for src_path, label in items:
            dst_path = SPLIT_DATA_DIR / split_name / label / src_path.name
            save_resized_rgb(src_path, dst_path)
        print(f"Prepared {split_name}: {len(items)} images")


if __name__ == "__main__":
    prepare_splits()
