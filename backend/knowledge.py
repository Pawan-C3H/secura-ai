from pathlib import Path

NOTES_DIR = Path(__file__).parent / "knowledge"
MAX_CHARS = 4000  # keeps notes small enough for num_ctx


def add_notes(prompt: str) -> str:
    notes = [
        path.read_text(encoding="utf-8")
        for path in sorted(NOTES_DIR.glob("*.md"))
        if path.stem.lower() in prompt.lower()
    ]
    if not notes:
        return prompt
    text = "\n\n".join(notes)[:MAX_CHARS]
    return f"{prompt}\n\nUse these checked notes over your own memory:\n{text}"