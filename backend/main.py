from pydantic import BaseModel, Field
from ai_engine import generate_response

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timezone

app = FastAPI(
    title="SecuraAI API",
    description="Backend API for the SecuraAI cybersecurity assistant.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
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
class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=5000)


@app.post("/api/chat")
async def chat(request: ChatRequest):
    prompt = request.message.strip()

    if not prompt:
        return {
            "status": "error",
            "response": "Please enter a message."
        }

    result = await generate_response(prompt)

    return {
        "status": result["status"],
        "message": prompt,
        "response": result["response"]
    }