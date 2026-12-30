
from typing import Literal

from pydantic import BaseModel, Field
from ai_engine import MODEL_NAME, generate_response, stream_response, ollama_status

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timezone
import asyncio
import json
import logging
from file_processor import process_file, MAX_FILE_SIZE
import os
from pathlib import Path
from dotenv import load_dotenv
from tavily import TavilyClient

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")

tavily_client = (
    TavilyClient(api_key=TAVILY_API_KEY)
    if TAVILY_API_KEY
    else None
)

MAX_TEXT = 40_000        # longest message or history item
MAX_FILE_CHARS = 15_000  # how much of a file the model gets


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

@app.get("/api/search")
async def web_search(q: str):
    if not q.strip():
        raise HTTPException(
            status_code=400,
            detail="Search query cannot be empty."
        )

    if tavily_client is None:
        raise HTTPException(
            status_code=503,
            detail="Web search is not configured. Check your Tavily API key."
        )

    try:
        results = await asyncio.to_thread(
            tavily_client.search,
            query=q,
            search_depth="basic",
            max_results=5,
            include_answer=True
        )

        return {
            "status": "success",
            "query": q,
            "answer": results.get("answer"),
            "results": [
                {
                    "title": item.get("title"),
                    "url": item.get("url"),
                    "content": item.get("content"),
                    "score": item.get("score")
                }
                for item in results.get("results", [])
            ]
        }

    except Exception:
        logging.exception("Tavily search failed")
        raise HTTPException(
            status_code=502,
            detail="Web search failed. Please try again."
        )


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=MAX_TEXT)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=MAX_TEXT)
    mode: Literal["study", "code"] | None = None
    images: list[str] = Field(default_factory=list, max_length=1)
    search: str | None = Field(default=None, max_length=300)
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

    def event_stream():
        for event in stream_response(
            prompt,
            history,
            request.mode,
            request.images,
            request.search
        ):
            yield f"data: {json.dumps(event)}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no"
        }
    )


@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    data = await file.read(MAX_FILE_SIZE + 1)

    try:
        result = await asyncio.to_thread(process_file, file.filename, data)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception:
        logging.exception("Could not process %s", file.filename)
        raise HTTPException(status_code=400, detail="Could not read this file.")

    text = result["content"].strip()

    if not text:
        raise HTTPException(status_code=400, detail="No readable text in this file.")

    return {
        "filename": result["filename"],
        "content": text[:MAX_FILE_CHARS],
        "truncated": len(text) > MAX_FILE_CHARS
    }
