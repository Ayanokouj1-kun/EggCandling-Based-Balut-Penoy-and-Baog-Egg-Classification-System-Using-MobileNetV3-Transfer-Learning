"""
FastAPI REST API for Balut, Penoy, and Baog classification.
"""

from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
import uuid

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.config import settings
from app.model_service import model_service
from app.preprocessing import preprocess_image_bytes
from app.supabase_service import supabase_service

app = FastAPI(
    title="Egg Candling Classification API",
    description="MobileNetV3Small inference API for Balut, Penoy, and Baog.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SaveHistoryRequest(BaseModel):
    predictedClass: str
    confidence: float
    probabilities: Dict[str, float]
    imageUri: Optional[str] = None
    notes: Optional[str] = None


@app.get("/health")
def health() -> Dict[str, Any]:
    return {
        "status": "ok",
        "modelLoaded": model_service.is_loaded,
        "supabaseConfigured": supabase_service.is_configured,
        "modelName": "MobileNetV3Small",
        "message": (
            "Model ready for inference."
            if model_service.is_loaded
            else "Backend running, waiting for trained model artifact."
        ),
    }


@app.post("/predict")
async def predict(
    file: UploadFile = File(...),
    save_to_history: bool = Form(default=False),
    notes: Optional[str] = Form(default=None),
) -> Dict[str, Any]:
    if not model_service.is_loaded:
        raise HTTPException(
            status_code=503,
            detail=(
                "Trained MobileNetV3Small model not loaded. "
                "Train the model in ai-model/ and verify MODEL_PATH."
            ),
        )

    image_bytes = await file.read()
    try:
        tensor = preprocess_image_bytes(image_bytes)
    except ValueError as exc:
        msg = str(exc)
        if msg in ("Uploaded file is empty.", "Unsupported or corrupted image file."):
            raise HTTPException(status_code=400, detail=msg) from exc
        return {
            "id": str(uuid.uuid4()),
            "imageUri": "",
            "predictedClass": "Unclassified",
            "probabilities": {
                "Balut": 0.0,
                "Penoy": 0.0,
                "Baog": 0.0,
                "Unclassified": 1.0,
            },
            "confidence": 1.0,
            "createdAt": datetime.now(timezone.utc).isoformat(),
            "isMock": False,
            "notes": msg,
        }

    prediction = model_service.predict(tensor)
    probs = {**prediction["probabilities"], "Unclassified": 0.0}
    if prediction["confidence"] < 0.55:
        uncl = round(1.0 - float(prediction["confidence"]), 6)
        return {
            "id": str(uuid.uuid4()),
            "imageUri": "",
            "predictedClass": "Unclassified",
            "probabilities": {
                "Balut": probs["Balut"],
                "Penoy": probs["Penoy"],
                "Baog": probs["Baog"],
                "Unclassified": uncl,
            },
            "confidence": uncl,
            "createdAt": datetime.now(timezone.utc).isoformat(),
            "isMock": False,
            "notes": "The photo provided is not a valid candled egg image. Please place the duck egg over a candling light in a dim environment and capture a centered photo.",
        }

    prediction["probabilities"] = probs

    image_url = ""
    record_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()

    if save_to_history and supabase_service.is_configured:
        image_url = (
            supabase_service.upload_egg_image(
                image_bytes, content_type=file.content_type or "image/jpeg"
            )
            or ""
        )
        saved = supabase_service.save_classification(
            predicted_class=prediction["predictedClass"],
            confidence=prediction["confidence"],
            probabilities=prediction["probabilities"],
            image_url=image_url,
            notes=notes,
        )
        return saved

    return {
        "id": record_id,
        "imageUri": image_url,
        "predictedClass": prediction["predictedClass"],
        "probabilities": prediction["probabilities"],
        "confidence": prediction["confidence"],
        "createdAt": created_at,
        "isMock": False,
        "notes": notes,
    }


@app.get("/history")
def get_history(limit: int = 50) -> List[Dict[str, Any]]:
    if not supabase_service.is_configured:
        raise HTTPException(
            status_code=503,
            detail="Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env.",
        )
    return supabase_service.list_classifications(limit=limit)


@app.post("/history")
def create_history(payload: SaveHistoryRequest) -> Dict[str, Any]:
    if not supabase_service.is_configured:
        raise HTTPException(
            status_code=503,
            detail="Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env.",
        )
    return supabase_service.save_classification(
        predicted_class=payload.predictedClass,
        confidence=payload.confidence,
        probabilities=payload.probabilities,
        image_url=payload.imageUri,
        notes=payload.notes,
    )
