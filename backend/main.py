
from fastapi import FastAPI
from datetime import datetime, timezone

app = FastAPI(
    title="SecuraAI API",
    description="Backend API for the SecuraAI cybersecurity assistant.",
    version="1.0.0"
)


@app.get("/")
async def root():
    return {
        "message": "Welcome to SecuraAI API",
        "status": "running",
        "application": "SecuraAI"
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


@app.get("/api/info")
async def application_info():
    return {
        "name": "SecuraAI",
        "description": "Your cybersecurity learning assistant",
        "version": "1.0.0",
        "features": [
            "Cybersecurity learning",
            "Network scanning explanations",
            "Web security education",
            "CTF assistance"
        ]
    }
