# Egg Classification System

A mobile application that classifies candled duck eggs as **Balut**, **Penoy**, or **Baog**. It uses a MobileNetV3Small model and supports on-device inference, an optional FastAPI backend, and optional Supabase storage.

## Features

- Capture a photo with the camera or choose one from the gallery.
- View the predicted egg class, confidence, and class probabilities.
- Save and review scan history.
- Run classification offline on supported native devices, or send images to the API.
- Export scan history as CSV.

## Project structure

```text
ai-model/     Model training, evaluation, and model artifacts
backend/      FastAPI inference API and optional Supabase integration
mobile-app/   Expo / React Native mobile application
```

## Run the mobile app

Requirements: Node.js and npm. From the project root:

```powershell
cd mobile-app
npm install
Copy-Item .env.example .env
npx expo start
```

Open the app with an Android device/emulator, iOS device/simulator, or web browser using the options shown by Expo.

On-device TensorFlow Lite inference uses a native module, so it requires an Expo development build rather than Expo Go. On web, inference uses the FastAPI backend.

The app supports three inference modes through `EXPO_PUBLIC_INFERENCE_MODE`:

- `offline` — runs the bundled TensorFlow Lite model on supported native devices. This is the code default if the setting is omitted.
- `api` — sends images to the FastAPI backend. The provided `.env.example` selects this mode.
- `mock` — uses demonstration predictions.

When using `api`, set `EXPO_PUBLIC_API_BASE_URL` in `mobile-app/.env`. Use the computer's reachable IP address instead of `localhost` when connecting from a physical phone.

## Run the backend

Requirements: Python 3.10–3.12 and the trained Keras model in `ai-model/artifacts/`.

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API reads its configuration from `backend/.env`. Check that it points to the model and class-index files under `ai-model/artifacts/`. The backend exposes:

- `GET /health` — backend and model status
- `POST /predict` — classify an uploaded image
- `GET /history` and `POST /history` — read and save cloud history when Supabase is configured

### Optional Supabase setup

1. Create a Supabase project.
2. Run [`backend/supabase/schema.sql`](backend/supabase/schema.sql) in the Supabase SQL Editor.
3. Configure `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_BUCKET` in `backend/.env`.

Keep the service-role key private and only in the backend environment file. Do not put it in the mobile app or commit it to Git.

## Train or evaluate the model

See [`ai-model/README.md`](ai-model/README.md) for dataset preparation and training instructions. The raw training images should be organized into `Fertile`, `Infertile`, and `Abnormal` folders; the pipeline maps these to Balut, Penoy, and Baog.

The backend uses the Keras model in `ai-model/artifacts/`. The mobile app's on-device mode uses the TensorFlow Lite model bundled in `mobile-app/assets/models/`.
