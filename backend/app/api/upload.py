from pathlib import Path
import shutil

from fastapi import APIRouter, File, UploadFile, HTTPException

from datetime import datetime

from app.kafka.config import TOPIC_NAME
from app.kafka.producer import publish_event


router = APIRouter()


UPLOAD_FOLDER = Path("uploads")
UPLOAD_FOLDER.mkdir(exist_ok=True)


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...)
):
    # Check that a file was actually provided
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file selected",
        )

    # Only allow PDF files
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported",
        )

    file_path = UPLOAD_FOLDER / file.filename

    # Check for duplicate document
    if file_path.exists():
        raise HTTPException(
            status_code=409,
            detail="Document already exists",
        )

    # Save document
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer,
        )

    # Create Kafka event
    event = {
        "event": "document-uploaded",
        "filename": file.filename,
        "timestamp": datetime.utcnow().isoformat(),
    }

    # Publish event
    publish_event(
        TOPIC_NAME,
        event,
    )

    return {
        "message": "Upload successful",
        "filename": file.filename,
    }