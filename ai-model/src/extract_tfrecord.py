"""
Extracts images and labels from Roboflow Object Detection TFRecord files
(`TFrecordTrain/{train,valid,test}/fertile-infertile.tfrecord`) and adds them
into `ai-model/data/splits/{train,val,test}/{Balut,Penoy}/`.
"""

import io
from pathlib import Path

from PIL import Image
import tensorflow as tf

from config import BASE_DIR, SPLIT_DATA_DIR

TFRECORD_ROOT = BASE_DIR.parent / "TFrecordTrain"
SPLIT_MAP = {
    "train": "train",
    "valid": "val",
    "test": "test",
}
LABEL_MAP = {
    "fertile": "Balut",
    "infertile": "Penoy",
    "abnormal": "Baog",
}


def extract_split(src_split: str, dst_split: str) -> dict[str, int]:
    tfrecord_path = TFRECORD_ROOT / src_split / "fertile-infertile.tfrecord"
    if not tfrecord_path.exists():
        print(f"[SKIP] Missing {tfrecord_path}")
        return {}

    counts: dict[str, int] = {"Balut": 0, "Penoy": 0, "Baog": 0}
    ds = tf.data.TFRecordDataset(str(tfrecord_path))

    for idx, raw in enumerate(ds):
        ex = tf.train.Example()
        ex.ParseFromString(raw.numpy())
        feat = ex.features.feature

        if "image/encoded" not in feat or "image/object/class/text" not in feat:
            continue

        img_bytes = feat["image/encoded"].bytes_list.value[0]
        class_texts = [
            t.decode("utf-8").strip().lower()
            for t in feat["image/object/class/text"].bytes_list.value
        ]
        if not class_texts:
            continue

        try:
            img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
        except Exception:
            continue

        w, h = img.size

        if len(class_texts) == 1:
            target_cls = LABEL_MAP.get(class_texts[0])
            if not target_cls:
                continue
            out_dir = SPLIT_DATA_DIR / dst_split / target_cls
            out_dir.mkdir(parents=True, exist_ok=True)
            img.save(out_dir / f"tfrec_{src_split}_{idx:05d}.jpg", quality=95)
            counts[target_cls] += 1
        else:
            xmins = feat["image/object/bbox/xmin"].float_list.value
            xmaxs = feat["image/object/bbox/xmax"].float_list.value
            ymins = feat["image/object/bbox/ymin"].float_list.value
            ymaxs = feat["image/object/bbox/ymax"].float_list.value

            for box_idx, cls_text in enumerate(class_texts):
                target_cls = LABEL_MAP.get(cls_text)
                if not target_cls or box_idx >= len(xmins):
                    continue
                x1 = max(0, int(xmins[box_idx] * w))
                y1 = max(0, int(ymins[box_idx] * h))
                x2 = min(w, int(xmaxs[box_idx] * w))
                y2 = min(h, int(ymaxs[box_idx] * h))
                if x2 - x1 < 24 or y2 - y1 < 24:
                    continue
                crop = img.crop((x1, y1, x2, y2))
                out_dir = SPLIT_DATA_DIR / dst_split / target_cls
                out_dir.mkdir(parents=True, exist_ok=True)
                crop.save(
                    out_dir / f"tfrec_{src_split}_{idx:05d}_b{box_idx}.jpg",
                    quality=95,
                )
                counts[target_cls] += 1

    return counts


def main() -> None:
    for src_split, dst_split in SPLIT_MAP.items():
        extracted = extract_split(src_split, dst_split)
        print(f"Extracted {src_split} -> {dst_split}: {extracted}")

    print("\n=== Updated Split Totals ===")
    for split in ["train", "val", "test"]:
        totals = {
            cls: len(list((SPLIT_DATA_DIR / split / cls).glob("*")))
            for cls in ["Balut", "Penoy", "Baog"]
        }
        print(f"{split}: {totals}")


if __name__ == "__main__":
    main()
