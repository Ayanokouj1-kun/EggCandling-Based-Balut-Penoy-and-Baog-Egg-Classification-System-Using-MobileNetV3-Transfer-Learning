import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


class Settings:
    port: int = int(os.getenv("PORT", "8000"))
    cors_origins: list[str] = [
        origin.strip()
        for origin in os.getenv("CORS_ORIGINS", "*").split(",")
        if origin.strip()
    ]

    model_path: Path = Path(
        os.getenv(
            "MODEL_PATH",
            str(BASE_DIR.parent / "ai-model" / "artifacts" / "mobilenetv3_egg_classifier.keras"),
        )
    )
    class_indices_path: Path = Path(
        os.getenv(
            "CLASS_INDICES_PATH",
            str(BASE_DIR.parent / "ai-model" / "artifacts" / "class_indices.json"),
        )
    )

    supabase_url: str = os.getenv("SUPABASE_URL", "").strip()
    supabase_service_role_key: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    supabase_bucket: str = os.getenv("SUPABASE_BUCKET", "egg-candling-images").strip()

    @property
    def supabase_configured(self) -> bool:
        return bool(
            self.supabase_url
            and self.supabase_service_role_key
            and "YOUR_PROJECT_ID" not in self.supabase_url
            and "YOUR_SUPABASE_SERVICE_ROLE_KEY" not in self.supabase_service_role_key
        )


settings = Settings()
