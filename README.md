# SecuraAI

**An AI-powered cybersecurity learning assistant built for students and aspiring ethical hackers.**

SecuraAI is a locally runnable AI chatbot designed to help users understand cybersecurity concepts, explore network security, learn ethical hacking, and practice technical problem-solving.

It combines a local Large Language Model (LLM), a FastAPI backend, a web-based frontend, and a knowledge base to provide an interactive cybersecurity learning experience.

## Features

- **AI-Powered Chat:** Ask cybersecurity questions and receive technical explanations.
- **Study Mode:** Learn cybersecurity concepts with structured explanations.
- **Code Mode:** Explore programming and cybersecurity-related code.
- **Local AI Inference:** Run Qwen3.5:9b through Ollama on your own machine.
- **Web Search:** Retrieve additional information using the Tavily API.
- **File Upload:** Upload supported documents and extract their text for AI-assisted analysis.
- **Image Input:** Send images with prompts for supported visual analysis.
- **Knowledge Base:** Includes reference notes covering topics such as TCP networking and Scapy.
- **Chat History:** Keep conversations accessible through the frontend.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, FastAPI |
| AI Runtime | Ollama |
| AI Model | Qwen3.5:9b |
| Web Search | Tavily API |
| Validation | Pydantic |
| Markdown Rendering | Marked |
| HTML Sanitization | DOMPurify |
| Code Highlighting | Highlight.js |

## Architecture

```text
             User
              |
              v
       Web Frontend
       HTML / CSS / JS
              |
              v
         FastAPI
              |
       +------+------+
       |      |      |
       v      v      v
     Ollama  Tavily  File
     Qwen    Search  Processor
       |
       v
   AI Response
       |
       v
    Frontend
```

## Project Structure

```text
secura-ai/
│
├── backend/
│   ├── main.py
│   ├── ai_engine.py
│   ├── file_processor.py
│   ├── knowledge.py
│   ├── web_search.py
│   ├── requirements.txt
│   │
│   └── knowledge/
│       ├── scapy.md
│       └── tcp.md
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── evaluation/
│   └── tcp_tests.md
│
├── .env.example
├── .gitignore
└── README.md
```

## Requirements

Before installing SecuraAI, make sure you have:

- Python 3.11 or newer
- [Ollama](https://ollama.com/)
- [Git](https://git-scm.com/)
- Visual Studio Code (recommended)
- A Tavily API key for web search functionality

A compatible machine is also required to run the local AI model.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Pawan-C3H/secura-ai.git
cd secura-ai
```

### 2. Create a virtual environment

```bash
py -m venv .venv
```

Activate it on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```bash
python -m pip install -r backend/requirements.txt
```

### 4. Install the Playwright browser

```bash
python -m playwright install chromium
```

### 5. Configure Ollama

Install Ollama and download the model:

```bash
ollama pull qwen3.5:9b
```

Make sure Ollama is running before starting the application.

### 6. Configure environment variables

Create your `.env` file from the provided template:

```powershell
Copy-Item .env.example .env
```

Open `.env` and configure your Tavily API key:

```env
TAVILY_API_KEY=your_actual_tavily_api_key
```

Get an API key from [Tavily](https://tavily.com/).

Web search will not work without a valid key. Other local AI functionality can run without it.

### 7. Start the backend

From the project root:

```powershell
cd backend
uvicorn main:app --reload
```

The backend will run at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 8. Start the frontend

Open the project in Visual Studio Code.

Use the Live Server extension to launch:

`frontend/index.html`

The expected frontend address is:

`http://127.0.0.1:5500/frontend/index.html`

Keep both the backend and frontend running while using SecuraAI.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome and status |
| GET | `/health` | Health check |
| GET | `/api/info` | Application information |
| GET | `/api/model` | Model information and status |
| GET | `/api/search` | Web search |
| POST | `/api/chat` | AI chat |
| POST | `/api/upload` | File upload and text extraction |

Interactive API documentation is available at `/docs`.

## Knowledge Base

SecuraAI includes a small reference knowledge base to support cybersecurity-related responses.

Current reference materials include:

- TCP networking
- Scapy

The knowledge base can be extended with additional cybersecurity learning materials.

## Security and Privacy

- AI inference runs locally through Ollama.
- Tavily web search requires an external API connection.
- API credentials should be stored in `.env`.
- Never commit real API keys or secrets to GitHub.
- Use SecuraAI for authorized cybersecurity learning and testing only.

## Current Project Status

SecuraAI is under active development.

The current version focuses on local AI interaction, cybersecurity learning, file processing, web search integration, and frontend functionality.

A publicly hosted version is not currently available.

## Future Improvements

- Publicly accessible hosted version
- User authentication and account management
- Usage limits for hosted access
- Expanded cybersecurity knowledge base
- Improved evaluation and testing
- Additional learning resources

## Author

**Pawan**

BSc CSIT Student | Cybersecurity and Ethical Hacking Learner

GitHub: [Pawan-C3H](https://github.com/Pawan-C3H)

---

*Built as a learning project to explore AI, cybersecurity, Python development, and ethical hacking.*