# Candlix: Egg Candling Classification System

Candlix is a mobile egg-candling application developed to help classify duck eggs as **Balut**, **Penoy**, or **Baog** from an image. The project brings together a mobile interface, an image-classification model, and an optional API and cloud-storage service.

The classification model uses **MobileNetV3Small transfer learning**. Its classification layers are trained for the project’s three egg classes, then selected layers of the pretrained ImageNet backbone are fine-tuned. This describes the model accurately: the application and workflow are developed for this project, while the neural-network backbone is pretrained rather than initialized and trained entirely from scratch.

## Dataset

The prepared training, validation, and test folders in `ai-model/data/splits/` contain **1,395 labeled egg images** in total. The class labels map to the source dataset categories as follows:

| Classification | Source category | Images |
|---|---|---:|
| Balut | Fertile | 784 |
| Penoy | Infertile | 488 |
| Baog | Abnormal | 123 |
| **Total** |  | **1,395** |

The dataset is imbalanced, with fewer Baog examples than Balut or Penoy. Model performance can vary with image quality, candling conditions, and how closely new images match the training data.

### Held-out test results

The current Keras model was evaluated on the checked-in test split (**87 images**). It classified **79 correctly**, for an accuracy of **90.80%**.

| Class | Precision | Recall | F1 score | Test images |
|---|---:|---:|---:|---:|
| Balut | 97.44% | 88.37% | 92.68% | 43 |
| Penoy | 85.71% | 100.00% | 92.31% | 30 |
| Baog | 84.62% | 78.57% | 81.48% | 14 |
| **Macro average** | **89.26%** | **88.98%** | **88.82%** | **87** |
| **Weighted average** | **91.33%** | **90.80%** | **90.75%** | **87** |

Accuracy is the share of test images classified correctly. Precision measures how often a predicted class was correct; recall measures how many examples of a class were found; and F1 is their harmonic mean. Because the test set is small and imbalanced, these results are a benchmark for this split, not a guarantee of field performance or an independent external validation. The app's per-image probability values are model outputs and should not be interpreted as calibrated certainty.

The confusion matrix below shows actual labels by row and predicted labels by column:

![Confusion matrix for the held-out test split](ai-model/artifacts/confusion_matrix.png)

To regenerate the prepared splits, place the original images in `ai-model/data/raw/` under `Fertile/`, `Infertile/`, and `Abnormal/`, then run the preprocessing script. The script recreates `ai-model/data/splits/`.

## Model and system

- Images are converted to RGB and resized to **224 × 224** for model input.
- Training uses image augmentation and a two-stage process: train the classification head, then fine-tune part of the MobileNetV3Small backbone.
- The model predicts one of three classes and returns class probabilities and a confidence score.
- The mobile app can run the bundled TensorFlow Lite model locally on supported native devices.
- The FastAPI backend provides image inference and can use Supabase for cloud history and image storage.
- The app also supports local scan history, result details, class filtering, and CSV export.

## Repository layout

```text
ai-model/     Dataset preparation, training, evaluation, and model artifacts
backend/      FastAPI inference service and optional Supabase integration
mobile-app/   Expo / React Native application
```

## Run the mobile application

Requirements: Node.js and npm.

```powershell
cd mobile-app
npm install
Copy-Item .env.example .env
npx expo start
```

The app supports Android, iOS, and web. On-device TensorFlow Lite inference uses a native module and requires an Expo development build; it is not available in Expo Go. Web inference uses the FastAPI backend.

Set `EXPO_PUBLIC_INFERENCE_MODE` in `mobile-app/.env` to choose a mode:

- `offline` — use the bundled TensorFlow Lite model on supported native devices. This is the application code’s default when the setting is omitted.
- `api` — send images to the FastAPI service. The provided `.env.example` selects this mode.
- `mock` — use demonstration predictions.

For `api` mode, set `EXPO_PUBLIC_API_BASE_URL` to the backend address. When connecting from a physical phone, use the computer’s local network IP address instead of `localhost`.

## Run the backend

Requirements: Python 3.10–3.12 and the Keras model under `ai-model/artifacts/`.

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend reads configuration from `backend/.env`. Check that the model and class-index paths point to the artifacts in `ai-model/artifacts/`. Once running, the service provides:

| Endpoint | Purpose |
|---|---|
| `GET /health` | Check API, model, and Supabase status |
| `POST /predict` | Classify an uploaded image |
| `GET /history` | Retrieve cloud history when Supabase is configured |
| `POST /history` | Save a classification to cloud history |

FastAPI's interactive API documentation is available at `http://localhost:8000/docs`.

### Optional Supabase configuration

1. Create a Supabase project.
2. Run [`backend/supabase/schema.sql`](backend/supabase/schema.sql) in the Supabase SQL Editor.
3. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_BUCKET` in `backend/.env`.

Keep the service-role key private in the backend environment file. Do not put it in the mobile app or commit it to Git.

## Train, evaluate, and export the model

The included prepared split directories can be used to train and evaluate the model. TensorFlow 2.16–2.18 supports Python 3.10–3.12.

```powershell
cd ai-model
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python src/train.py
python src/evaluate.py
python src/export_tflite.py
```

Training saves the Keras model and class indices in `ai-model/artifacts/`. Evaluation prints the test-set classification report and writes `confusion_matrix.png`. Exporting the model creates a TensorFlow Lite artifact and copies it, with the class indices, into `mobile-app/assets/models/`.

For more detail about the model data pipeline, see [`ai-model/README.md`](ai-model/README.md). For backend-specific instructions, see [`backend/README.md`](backend/README.md).
