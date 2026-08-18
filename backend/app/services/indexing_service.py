from app.services.pdf_service import extract_text
from app.services.chunk_service import chunk_text
from app.services.embedding_service import generate_embedding
from app.services.qdrant_service import (
    create_collection,
    store_embedding,
    delete_document_embeddings,
)

import uuid
import os

def index_document(pdf_path: str):

    document_name = os.path.basename(pdf_path)
    delete_document_embeddings(document_name)
    print("=" * 60)
    print("Indexing Document")
    print("=" * 60)

    # Step 1
    text = extract_text(pdf_path)

    # Step 2
    chunks = chunk_text(text)

    print(f"Total Chunks: {len(chunks)}")

    if not chunks:
        print("No text found.")
        return

    # Step 3
    first_embedding = generate_embedding(chunks[0])

    create_collection(len(first_embedding))

    # Step 4
    store_embedding(
        point_id=str(uuid.uuid4()),
        embedding=first_embedding,
        text=chunks[0],
        document_name=document_name,
    )

    # Step 5
    for chunk in chunks[1:]:

        embedding = generate_embedding(chunk)

        store_embedding(
            point_id=str(uuid.uuid4()),
            embedding=embedding,
            text=chunk,
            document_name=document_name,
        )

    print()
    print("Document indexed successfully.")