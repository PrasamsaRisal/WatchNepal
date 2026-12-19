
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
