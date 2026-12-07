# Backend Module (`backend/`)

FastAPI REST API for candled duck egg preprocessing, MobileNetV3Small inference, and Supabase PostgreSQL + Storage persistence.

## 1. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Supabase details:
```powershell
cd backend
copy .env.example .env
```

## 2. Configure Supabase Database & Storage
1. Open your Supabase project -> **SQL Editor**.
2. Run the SQL in `backend/supabase/schema.sql`.
3. Copy your **Project URL** and **service_role key** (Project Settings -> API) into `backend/.env`.

## 3. Run Locally
```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Test health check at `http://localhost:8000/health`.
