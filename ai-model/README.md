# AI Model Module (`ai-model/`)

TensorFlow / Keras **MobileNetV3Small** transfer learning pipeline for classifying candled duck eggs into `Balut`, `Penoy`, and `Baog`.

## 1. Place Your Dataset
Place your candled egg images (`.jpg`, `.png`, `.webp`) inside the raw dataset folders below. `preprocess.py` automatically maps them to the app's target labels:
```text
ai-model/data/raw/
├── Fertile/     # -> Balut
├── Infertile/   # -> Penoy
└── Abnormal/    # -> Baog
```

## 2. Environment Setup
> **Note:** TensorFlow 2.16–2.18 supports Python **3.10–3.12**. If your system Python is 3.13, create a Python 3.11 or 3.12 virtual environment (or run in Google Colab).

```powershell
cd ai-model
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

## 3. Run the Pipeline
```powershell
# 1. Validate images and create 70/15/15 train/val/test splits
python src/preprocess.py

# 2. Train MobileNetV3Small (feature extraction + fine-tuning)
python src/train.py

# 3. Evaluate on the held-out test set
python src/evaluate.py
```

Trained outputs are saved to `ai-model/artifacts/mobilenetv3_egg_classifier.keras` and `ai-model/artifacts/class_indices.json`.
