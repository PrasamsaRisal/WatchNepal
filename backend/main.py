
from fastapi import FastAPI
from backend.domains.routes import router as domains_router

app = FastAPI(
    title="WatchNepal API",
    description="Website Reliability and Security Monitoring Platform",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Welcome to WatchNepal API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


app.include_router(
    domains_router,
    prefix="/domains",
    tags=["Website Monitoring"]
)
import os
from pathlib import Path

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env", override=True)

from starlette.middleware.sessions import SessionMiddleware

# from backend.auth.routes import router as auth_router

app = FastAPI(
    title="WatchNepal API",
    description="Website Reliability and Security Monitoring Platform",
    version="1.0.0"
)

app.add_middleware(
    SessionMiddleware,
    secret_key=os.getenv("SECRET_KEY", "development-only-change-me"),
    same_site="lax",
    https_only=os.getenv("ENVIRONMENT") == "production",
)

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten to your frontend origin once working
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# app.include_router(auth_router)

from backend.api_adapter import router as api_adapter_router

app.include_router(api_adapter_router, prefix="/api", tags=["Frontend Adapter"])

@app.get("/")
def home():
    return {
        "message": "Welcome to WatchNepal API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


app.include_router(
    domains_router,
    prefix="/domains",
    tags=["Website Monitoring"]
)