
from pathlib import Path

NOTES_DIR = Path(__file__).parent / "knowledge"
MAX_CHARS = 7000

TOPIC_KEYWORDS = {
    "tcp": [
        "tcp", "three-way handshake", "syn", "syn-ack",
        "acknowledgment", "rst", "reset", "tcp flags",
        "sequence number", "port scanning",
    ],
    "scapy": [
        "scapy", "sr1", "sr", "send", "packet crafting",
        "packet sniffing",
    ],
}


def add_notes(prompt: str) -> str:
    prompt_lower = prompt.lower()
    selected_files = set()

    for filename, keywords in TOPIC_KEYWORDS.items():
        if any(keyword in prompt_lower for keyword in keywords):
            selected_files.add(filename)

    notes = []

    for filename in sorted(selected_files):
        path = NOTES_DIR / f"{filename}.md"

        if path.is_file():
            notes.append(path.read_text(encoding="utf-8"))

    if not notes:
        return prompt

    text = "\n\n".join(notes)[:MAX_CHARS]

    return (
        f"{prompt}\n\n"
        "Use these checked technical notes as the primary "
        "reference. If they do not cover something, say so.\n\n"
        f"{text}"
    )
if __name__ == "__main__":
    test_prompt = "Explain the TCP three-way handshake."

    result = add_notes(test_prompt)

    print("TCP notes loaded:", "TCP Header Flags" in result)
    print("Prompt length:", len(result))
    print("\n--- Retrieved prompt ---\n")
    print(result)