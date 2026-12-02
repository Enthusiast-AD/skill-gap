import fitz  # PyMuPDF
import docx
import io
from pathlib import Path

MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_PDF_PAGES = 25
MAX_EXTRACTED_CHARS = 50_000
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}


def validate_file(file_bytes: bytes, filename: str) -> None:
    """Validate file size, extension, and magic bytes before parsing."""
    if not filename:
        raise ValueError("Missing filename.")
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError("Unsupported file format. Upload a PDF, DOCX, or TXT file.")
    if not file_bytes:
        raise ValueError("Uploaded file is empty.")
    if len(file_bytes) > MAX_UPLOAD_BYTES:
        raise ValueError("File exceeds 5MB maximum size.")
    if ext == ".pdf" and not file_bytes.lstrip().startswith(b"%PDF"):
        raise ValueError("Invalid PDF file header.")
    if ext == ".docx" and not file_bytes.startswith(b"PK\x03\x04"):
        raise ValueError("Invalid DOCX file header.")


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extracts bounded text from a PDF file."""
    try:
        text_parts = []
        total_len = 0
        with fitz.open(stream=file_bytes, filetype="pdf") as doc:
            for idx, page in enumerate(doc):
                if idx >= MAX_PDF_PAGES or total_len >= MAX_EXTRACTED_CHARS:
                    break
                chunk = page.get_text().replace("\x00", "")
                text_parts.append(chunk)
                total_len += len(chunk)
        return "".join(text_parts)[:MAX_EXTRACTED_CHARS].strip()
    except Exception as e:
        print(f"Error extracting PDF: {e}")
        return ""


def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extracts bounded text from a DOCX file."""
    try:
        doc = docx.Document(io.BytesIO(file_bytes))
        text = "\n".join([para.text for para in doc.paragraphs]).replace("\x00", "")
        return text[:MAX_EXTRACTED_CHARS].strip()
    except Exception as e:
        print(f"Error extracting DOCX: {e}")
        return ""


def extract_text(file_bytes: bytes, filename: str) -> str:
    """Validates and extracts text from PDF, DOCX, or TXT."""
    validate_file(file_bytes, filename)
    ext = Path(filename).suffix.lower()
    if ext == ".pdf":
        return extract_text_from_pdf(file_bytes)
    if ext == ".docx":
        return extract_text_from_docx(file_bytes)
    return file_bytes.decode("utf-8", errors="ignore").replace("\x00", "")[:MAX_EXTRACTED_CHARS].strip()
