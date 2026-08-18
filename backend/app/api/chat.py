from typing import Optional

from fastapi import APIRouter
from pydantic import BaseModel

from app.services.embedding_service import generate_embedding
from app.services.qdrant_service import search_embeddings
from app.services.rag_service import generate_answer
from app.services.metrics_service import record_question

router = APIRouter()


class ChatRequest(BaseModel):
    question: str
    document: Optional[str] = None


@router.post("/chat")
def chat(request: ChatRequest):

    question = request.question

    record_question(
    question=question,
    document=request.document,)

    query_embedding = generate_embedding(
        question
    )

    results = search_embeddings(
        query_embedding,
        document_name=request.document,
    )

    context = "\n\n".join(
        result.payload["text"]
        for result in results
    )

    answer = generate_answer(
        question,
        context,
    )

    return {
        "question": question,
        "document": request.document,
        "answer": answer,
        "context": context,
    }