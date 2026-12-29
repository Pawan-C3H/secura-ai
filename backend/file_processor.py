
import csv
import io
import json
import mimetypes
import zipfile
from pathlib import Path

import yaml
from bs4 import BeautifulSoup
from docx import Document
from ebooklib import epub, ITEM_DOCUMENT
from odf import text as odf_text, teletype
from odf.opendocument import load as load_odt
from openpyxl import load_workbook
from pptx import Presentation
from pypdf import PdfReader
from striprtf.striprtf import rtf_to_text


MAX_FILE_SIZE = 20 * 1024 * 1024  # 20 MB

SUPPORTED_EXTENSIONS = {
    ".pdf", ".docx", ".xlsx", ".pptx", ".odt",
    ".txt", ".md", ".csv", ".json", ".yaml", ".yml",
    ".html", ".htm", ".epub", ".rtf",
    ".py", ".js", ".ts", ".jsx", ".tsx",
    ".java", ".c", ".cpp", ".h", ".hpp",
    ".css", ".sql", ".sh", ".ps1", ".php",
    ".go", ".rs", ".rb", ".xml", ".log",
    ".ini", ".toml", ".env", ".bat"
}

TEXT_EXTENSIONS = {
    ".txt", ".md", ".py", ".js", ".ts", ".jsx", ".tsx",
    ".java", ".c", ".cpp", ".h", ".hpp", ".css",
    ".sql", ".sh", ".ps1", ".php", ".go", ".rs",
    ".rb", ".xml", ".log", ".ini", ".toml", ".env", ".bat"
}


def decode_text(data: bytes) -> str:
    """Decode text using common encodings."""
    for encoding in ("utf-8", "utf-8-sig", "latin-1"):
        try:
            return data.decode(encoding)
        except UnicodeDecodeError:
            continue

    raise ValueError("Unable to decode this text file.")


def extract_pdf(data: bytes) -> str:
    reader = PdfReader(io.BytesIO(data))

    if reader.is_encrypted:
        raise ValueError("Password-protected PDFs are not supported yet.")

    return "\n\n".join(
        page.extract_text() or ""
        for page in reader.pages
    )


def extract_docx(data: bytes) -> str:
    document = Document(io.BytesIO(data))

    paragraphs = [
        paragraph.text
        for paragraph in document.paragraphs
    ]

    for table in document.tables:
        for row in table.rows:
            paragraphs.append(" | ".join(cell.text for cell in row.cells))

    return "\n".join(paragraphs)


def extract_xlsx(data: bytes) -> str:
    workbook = load_workbook(
        io.BytesIO(data),
        read_only=True,
        data_only=True
    )

    output = []

    try:
        for sheet in workbook.worksheets:
            output.append(f"Sheet: {sheet.title}")

            for row in sheet.iter_rows(values_only=True):
                values = [
                    str(value) if value is not None else ""
                    for value in row
                ]

                if any(values):
                    output.append(" | ".join(values))
    finally:
        workbook.close()

    return "\n".join(output)


def extract_pptx(data: bytes) -> str:
    presentation = Presentation(io.BytesIO(data))
    output = []

    for index, slide in enumerate(presentation.slides, start=1):
        output.append(f"Slide {index}")

        for shape in slide.shapes:
            if shape.has_text_frame:
                output.append(shape.text)

            if shape.has_table:
                for row in shape.table.rows:
                    output.append(
                        " | ".join(cell.text for cell in row.cells)
                    )

    return "\n".join(output)


def extract_odt(data: bytes) -> str:
    document = load_odt(io.BytesIO(data))
    return teletype.extractText(document.getElementsByType(odf_text.P))


def extract_epub(data: bytes) -> str:
    book = epub.read_epub(
        io.BytesIO(data),
        options={"ignore_ncx": True}
    )

    output = []

    for item in book.get_items():
        if item.get_type() == ITEM_DOCUMENT:
            soup = BeautifulSoup(item.get_content(), "html.parser")
            output.append(soup.get_text(separator="\n"))

    return "\n\n".join(output)


def extract_html(data: bytes) -> str:
    soup = BeautifulSoup(decode_text(data), "html.parser")

    for element in soup(["script", "style", "noscript"]):
        element.decompose()

    return soup.get_text(separator="\n", strip=True)


def extract_csv(data: bytes) -> str:
    text = decode_text(data)
    rows = csv.reader(io.StringIO(text))

    return "\n".join(
        " | ".join(row)
        for row in rows
    )


def extract_rtf(data: bytes) -> str:
    return rtf_to_text(decode_text(data))


def process_file(filename: str, data: bytes) -> dict:
    """
    Extract readable content from a supported file.

    Returns filename, extension, extracted text and processing status.
    """

    extension = Path(filename).suffix.lower()

    if extension not in SUPPORTED_EXTENSIONS:
        raise ValueError(f"Unsupported file type: {extension or 'unknown'}")

    if not data:
        raise ValueError("The uploaded file is empty.")

    if len(data) > MAX_FILE_SIZE:
        raise ValueError("Maximum file size is 20 MB.")

    if extension == ".pdf":
        content = extract_pdf(data)

    elif extension == ".docx":
        content = extract_docx(data)

    elif extension == ".xlsx":
        content = extract_xlsx(data)

    elif extension == ".pptx":
        content = extract_pptx(data)

    elif extension == ".odt":
        content = extract_odt(data)

    elif extension == ".epub":
        content = extract_epub(data)

    elif extension in {".html", ".htm"}:
        content = extract_html(data)

    elif extension == ".csv":
        content = extract_csv(data)

    elif extension == ".rtf":
        content = extract_rtf(data)

    elif extension == ".json":
        content = json.dumps(
            json.loads(decode_text(data)),
            indent=2,
            ensure_ascii=False
        )

    elif extension in {".yaml", ".yml"}:
        content = yaml.safe_dump(
            yaml.safe_load(decode_text(data)),
            allow_unicode=True,
            sort_keys=False
        )

    elif extension in TEXT_EXTENSIONS:
        content = decode_text(data)

    else:
        raise ValueError("This file format has no configured processor.")

    return {
        "filename": Path(filename).name,
        "extension": extension,
        "size": len(data),
        "content": content,
        "status": "success"
    }
