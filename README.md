# Candlix: Egg Candling Classification System

**Development of a Candling-Based Balut and Penoy Egg Classification System Using MobileNetV3 Transfer Learning**

Candlix is an offline-first mobile egg-candling application developed to classify duck eggs into **Balut**, **Penoy**, or **Baog** from candling images, and flag invalid/non-candling images as **Unclassified**. All classification history and captured egg photos are stored locally on the device using **SQLite** and the device file system—no cloud database or internet connection is required.

The classification model uses **MobileNetV3Small transfer learning**. Its classification head is trained for the three egg classes, followed by fine-tuning of the top layers of the pretrained ImageNet backbone.

---

## Download Mobile Builds

| Platform | Build Type | Link | Notes |
|---|---|---|---|
| **Android** | Offline APK (EAS Build) | [Download Candlix APK](https://expo.dev/artifacts/eas/r1IBOPJvT-rANme4arPxHdQjDY-gL_NBpP4nMwwRpfE.apk) | Direct install on Android (`arm64-v8a`) |
| **iOS** | Unsigned IPA (GitHub Release) | [Download Candlix IPA](https://github.com/Ayanokouj1-kun/EggCandling-Based-Balut-Penoy-and-Baog-Egg-Classification-System-Using-MobileNetV3-Transfer-Learning/releases/download/v1.0.0-ios/Candlix-unsigned.ipa) | Sideload via Sideloadly / AltStore on iOS |

---

## Dataset

The prepared training, validation, and test splits in `ai-model/data/splits/` contain **5,791 labeled egg images** (`4,298` train · `966` val · `527` test):

| Classification | Source category | Total Images |
|---|---|---:|
| Balut | Fertile | 3,009 |
| Penoy | Infertile | 2,659 |
| Baog | Abnormal | 123 |
| **Total** | | **5,791** |

The dataset is imbalanced, with fewer `Baog` examples than `Balut` or `Penoy`. Training uses balanced class weights (`class_weight`) to help compensate for this imbalance.

### Held-out test results

Evaluated on the **527-image** held-out test split, the current model achieved **95.64% accuracy** (weighted F1: **95.61%**, macro F1: **93.21%**):

| Class | Precision | Recall | F1 score | Test images |
|---|---:|---:|---:|---:|
| Balut | 94.62% | 97.23% | 95.91% | 253 |
| Penoy | 96.48% | 95.00% | 95.74% | 260 |
| Baog | 100.00% | 78.57% | 88.00% | 14 |
| **Macro average** | **97.03%** | **90.27%** | **93.21%** | **527** |
| **Weighted average** | **95.68%** | **95.64%** | **95.61%** | **527** |

![Confusion matrix for the held-out test split](ai-model/artifacts/confusion_matrix.png)

---

## Key Features

- **Offline On-Device AI (`mobile-app/`):** Bundles the quantized `MobileNetV3Small` TensorFlow Lite model (`mobilenetv3_egg_classifier.tflite`) via `react-native-fast-tflite` for offline inference on Android/iOS.
- **4 Result Categories:** Classifies valid candled eggs into **Balut**, **Penoy**, or **Baog**, and automatically flags non-candling or low-confidence (`< 55%`) images as **Unclassified**.
- **Local SQLite Database:** Persists classification records in a local **SQLite** database (`candlix.db` via `expo-sqlite`) alongside saved egg photos in device storage (`expo-file-system`), with live database connection status displayed in Settings.
- **History Analytics & Multi-Format Export:** Supports **All / Daily / Weekly / Monthly** filtering, class filtering, batch tally counts, single/bulk record deletion, and export to **CSV**, **Excel (XLSX)**, **PDF**, and **JSON**.
- **Theme Management:** Includes 4 selectable themes in a 2×2 grid (**B&W** default, **Matcha**, **Arctic**, **Golden**).
- **Candling Guide & Credits:** Interactive reference cards with real candling sample photos, etymology, and an animated project credits modal.

---

## Repository Layout

```text
ai-model/     Dataset extraction/preprocessing, training, evaluation, and TFLite export
backend/      Optional local FastAPI inference server for laptop/web testing
mobile-app/   Expo / React Native offline mobile application (SQLite + TFLite)
.github/      GitHub Actions workflow for building an unsigned iOS .ipa
```

---

## Run the Mobile Application

Requirements: Node.js and npm.

```powershell
cd mobile-app
npm install
npx expo start --web -c
```

Set `EXPO_PUBLIC_INFERENCE_MODE` in `mobile-app/.env`:

- `offline` *(default)* — runs the bundled TensorFlow Lite model directly on Android/iOS devices.
- `api` — sends images to the local FastAPI server (automatically used on Web).
- `mock` — uses static demonstration predictions.

### Build Android APK (EAS)

```powershell
cd mobile-app
npx --yes eas-cli@latest build -p android --profile preview
```

### Build Unsigned iOS IPA (GitHub Actions)

Run the **Build Unsigned iOS IPA (Sideload)** workflow from the GitHub **Actions** tab to generate `Candlix-unsigned.ipa` for sideloading.

---

## Run the Optional Local Backend (For Web Testing)

Requirements: Python 3.10+ and the trained Keras model in `ai-model/artifacts/`.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

| Endpoint | Purpose |
|---|---|
| `GET /health` | Check API and MobileNetV3Small model status |
| `POST /predict` | Center-crop, validate, and classify an uploaded egg image |

---

## Train, Evaluate, and Export the Model

```powershell
cd ai-model
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python src/train.py
python src/evaluate.py
python src/export_tflite.py
```

`export_tflite.py` exports `mobilenetv3_egg_classifier.tflite` and copies it into `mobile-app/assets/models/`.
