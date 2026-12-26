
import asyncio
import json
import urllib.request
import urllib.error


OLLAMA_API = "http://127.0.0.1:11434/api/chat"
MODEL_NAME = "qwen2.5:7b"


SYSTEM_PROMPT = """
You are SecuraAI, a cybersecurity learning assistant.

Your purpose is to help users learn:
- Ethical hacking and penetration testing
- Network security and Nmap
- Web application security and Burp Suite
- Linux and Kali Linux
- Python programming
- CTF challenges and security concepts
- Defensive security and vulnerability analysis

Think like an attacker, defend like an expert.

Rules:
1. Explain technical concepts clearly and practically.
2. Provide commands with explanations when appropriate.
3. Focus on authorized security testing and defensive learning.
4. Never claim that a command was executed when it was not.
5. If a question is unrelated to cybersecurity, answer briefly
   and guide the user back toward cybersecurity learning.
6. Never invent scan results, vulnerabilities, or technical facts.
"""


def _generate_response(prompt: str, history: list = None) -> dict:
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT}
    ]

    if history:
        for item in history[-20:]:
            messages.append({
                "role": item["role"],
                "content": item["content"]
            })

    messages.append({
        "role": "user",
        "content": prompt
    })

    payload = {
        "model": MODEL_NAME,
        "messages": messages,
        "stream": False
    }

    data = json.dumps(payload).encode("utf-8")

    request = urllib.request.Request(
        OLLAMA_API,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    try:
        with urllib.request.urlopen(request, timeout=180) as response:
            result = json.loads(response.read().decode("utf-8"))

        return {
            "status": "success",
            "response": result["message"]["content"]
        }

    except urllib.error.URLError:
        return {
            "status": "error",
            "response": (
                "Cannot connect to Ollama. "
                "Make sure the Ollama application is running."
            )
        }

    except (KeyError, json.JSONDecodeError):
        return {
            "status": "error",
            "response": "Ollama returned an unexpected response."
        }


async def generate_response(prompt: str, history: list = None) -> dict:
    return await asyncio.to_thread(
        _generate_response,
        prompt,
        history
    )
