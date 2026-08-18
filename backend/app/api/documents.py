from pathlib import Path
from datetime import datetime
from app.services.qdrant_service import delete_document_embeddings
from fastapi import APIRouter
from fastapi import HTTPException
router = APIRouter()

UPLOAD_FOLDER = Path("uploads")


@router.get("/documents")
async def get_documents():
    documents = []

    for file in UPLOAD_FOLDER.iterdir():
        if file.is_file():
            stat = file.stat()

            documents.append(
                {
                    "filename": file.name,
                    "size": stat.st_size,
                    "uploadedAt": datetime.fromtimestamp(
                        stat.st_mtime
                    ).isoformat(),
                    "status": "Uploaded",
                }
            )

    return {
        "documents": documents,
        "total": len(documents),
    }

@router.delete("/documents/{filename}")
async def delete_document(filename: str):
    file_path = UPLOAD_FOLDER / filename

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    # Delete PDF
    file_path.unlink()

    # Delete document's vectors from Qdrant
    delete_document_embeddings(filename)

    return {
        "message": "Document deleted successfully",
        "filename": filename,
    }