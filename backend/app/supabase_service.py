"""
Supabase Storage & PostgreSQL integration for classification history.
"""

import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from supabase import Client, create_client

from app.config import settings


class SupabaseService:
    def __init__(self) -> None:
        self.client: Optional[Client] = None
        if settings.supabase_configured:
            self.client = create_client(
                settings.supabase_url,
                settings.supabase_service_role_key,
            )

    @property
    def is_configured(self) -> bool:
        return self.client is not None

    def upload_egg_image(self, image_bytes: bytes, content_type: str = "image/jpeg") -> Optional[str]:
        if not self.client:
            return None

        filename = f"candling/{uuid.uuid4().hex}.jpg"
        self.client.storage.from_(settings.supabase_bucket).upload(
            path=filename,
            file=image_bytes,
            file_options={"content-type": content_type},
        )
        return self.client.storage.from_(settings.supabase_bucket).get_public_url(filename)

    def save_classification(
        self,
        predicted_class: str,
        confidence: float,
        probabilities: Dict[str, float],
        image_url: Optional[str] = None,
        notes: Optional[str] = None,
    ) -> Dict[str, Any]:
        if not self.client:
            raise RuntimeError("Supabase is not configured. Check backend/.env.")

        payload = {
            "predicted_class": predicted_class,
            "confidence": confidence,
            "probabilities": probabilities,
            "image_url": image_url,
            "notes": notes,
        }
        response = self.client.table("classifications").insert(payload).execute()
        row = response.data[0]
        return self._format_row(row)

    def list_classifications(self, limit: int = 50) -> List[Dict[str, Any]]:
        if not self.client:
            return []

        response = (
            self.client.table("classifications")
            .select("*")
            .order("created_at", desc=True)
            .limit(limit)
            .execute()
        )
        return [self._format_row(row) for row in (response.data or [])]

    @staticmethod
    def _format_row(row: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "id": str(row["id"]),
            "imageUri": row.get("image_url") or "",
            "predictedClass": row["predicted_class"],
            "probabilities": row["probabilities"],
            "confidence": float(row["confidence"]),
            "createdAt": row.get("created_at") or datetime.now(timezone.utc).isoformat(),
            "isMock": False,
            "savedToCloud": True,
            "notes": row.get("notes"),
        }


supabase_service = SupabaseService()
