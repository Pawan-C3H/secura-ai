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

- Python 3.14.11 (tested)
- Git
- [Ollama](https://ollama.com/)
- A compatible computer capable of running Qwen3.5:9b
- Visual Studio Code with the Live Server extension (recommended)
- A Tavily API key (optional, required for web search)

The AI model runs locally through Ollama. Performance depends on your computer's available RAM, GPU, and hardware capabilities.

Web search requires an internet connection and a valid Tavily API key. Other local AI functionality does not require Tavily.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Pawan-C3H/secura-ai.git
cd secura-ai
```

### 2. Create a virtual environment

Create a Python virtual environment from the project root:

```bash
python -m venv .venv
```

**Activate it on Windows PowerShell:**

```powershell
.\.venv\Scripts\Activate.ps1
```

**Activate it on Windows Command Prompt:**

```cmd
.venv\Scripts\activate.bat
```

**Activate it on Linux and macOS:**

```bash
source .venv/bin/activate
```

If PowerShell blocks script activation, use the following command for the current terminal session:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Then activate the environment again.

### 3. Install dependencies

Install the required Python packages:

```bash
python -m pip install -r backend/requirements.txt
```

Install the Playwright Chromium browser:

```bash
python -m playwright install chromium
```


### 4. Configure Ollama

1. Download and install [Ollama](https://ollama.com/).
2. Make sure the Ollama application is running.
3. Download the required AI model:

```bash
ollama pull qwen3.5:9b
```

4. Verify that the model is available:

```bash
ollama list
```

SecuraAI uses the locally installed `qwen3.5:9b` model through Ollama.

**Note:** The model requires sufficient system RAM and GPU resources. Performance varies depending on your hardware.

### 5. Configure environment variables

Create your `.env` file from the provided template.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Linux and macOS:**

```bash
cp .env.example .env
```

Open `.env` and add your Tavily API key:

```env
TAVILY_API_KEY=your_actual_tavily_api_key
```

Get an API key from [Tavily](https://tavily.com/).

Web search requires a valid Tavily API key. Other local AI functionality can run without it.

**Important:** Never upload your `.env` file or API keys to GitHub.

### 6. Start the backend

From the project root, open a terminal and run:

```bash
cd backend
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The backend will run at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

Health check:

`http://127.0.0.1:8000/health`

Keep this terminal running while using SecuraAI.

### 7. Start the frontend

The frontend is a static web application.

1. Open the project folder in Visual Studio Code.
2. Install the **Live Server** extension.
3. Open `frontend/index.html`.
4. Right-click and select **Open with Live Server**.

The expected frontend address is:

`http://127.0.0.1:5500/frontend/index.html`

**Important:**
- Keep both the backend and frontend running.
- The frontend should run on port `5500` because the backend's CORS configuration allows this origin.
- Do not open `index.html` directly as a local file.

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