import os
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()


class Settings:
    PROJECT_NAME = "WatchNepal"
    VERSION = "1.0.0"

    DATABASE_URL = os.getenv("DATABASE_URL")
    REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

    GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
    GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")

    SECRET_KEY = os.getenv("SECRET_KEY")

    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL is missing from .env")

    if not SECRET_KEY:
        raise RuntimeError("SECRET_KEY is missing from .env")


settings = Settings()