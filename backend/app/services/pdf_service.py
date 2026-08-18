import fitz


def extract_text(pdf_path: str) -> str:
    """
    Reads every page from a PDF and returns all text.
    """

    document = fitz.open(pdf_path)

    text = ""

    for page in document:
        text += page.get_text()

    document.close()

    return text