
from typing import Literal

from pydantic import BaseModel, Field
from ai_engine import MODEL_NAME, generate_response, ollama_status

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


@app.get("/api/model")
async def model_info():
    return {"model": MODEL_NAME, "status": await ollama_status()}


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=20000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=5000)
    history: list[ChatMessage] = Field(
        default_factory=list,
        max_length=20
    )


@app.post("/api/chat")
async def chat(request: ChatRequest):
    prompt = request.message.strip()

    if not prompt:
        return {
            "status": "error",
            "response": "Please enter a message."
        }

    history = [
        message.model_dump()
        for message in request.history
    ]

    result = await generate_response(prompt, history)

    return {
        "status": result["status"],
        "message": prompt,
        "response": result["response"]
    }
