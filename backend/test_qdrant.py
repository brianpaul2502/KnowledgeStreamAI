from app.services.embedding_service import generate_embedding
from app.services.qdrant_service import (
    create_collection,
    store_embedding,
)

text = "Amazon Bedrock provides foundation models."

embedding = generate_embedding(text)

create_collection(len(embedding))

store_embedding(
    point_id=1,
    embedding=embedding,
    text=text,
)

print("Finished.")