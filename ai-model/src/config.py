from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
RAW_DATA_DIR = DATA_DIR / "raw"
SPLIT_DATA_DIR = DATA_DIR / "splits"
ARTIFACTS_DIR = BASE_DIR / "artifacts"

# Canonical class order shared between ai-model and backend
CLASS_NAMES = ["Balut", "Penoy", "Baog"]
NUM_CLASSES = len(CLASS_NAMES)

# Maps raw dataset folder names to canonical project labels
RAW_CLASS_MAP = {
    "Fertile": "Balut",
    "Infertile": "Penoy",
    "Abnormal": "Baog",
}

IMAGE_SIZE = (224, 224)
BATCH_SIZE = 32
SEED = 42

# Split ratios
TRAIN_RATIO = 0.70
VAL_RATIO = 0.15
TEST_RATIO = 0.15

# Training hyperparameters
INITIAL_EPOCHS = 15
FINE_TUNE_EPOCHS = 15
INITIAL_LR = 1e-3
FINE_TUNE_LR = 1e-4
FINE_TUNE_AT_LAYER = 100

MODEL_FILENAME = "mobilenetv3_egg_classifier.keras"
CLASS_INDICES_FILENAME = "class_indices.json"
