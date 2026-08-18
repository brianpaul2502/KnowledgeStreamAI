from app.services.embedding_service import generate_embedding
from app.services.qdrant_service import search_embeddings
from app.services.rag_service import generate_answer

question = "What is Amazon Bedrock?"

query_embedding = generate_embedding(question)

results = search_embeddings(query_embedding)

context = "\n\n".join(
    result.payload["text"]
    for result in results
)

print("=" * 60)
print("Retrieved Context")
print("=" * 60)
print(context)

print()

answer = generate_answer(
    question,
    context,
)

print("=" * 60)
print("Final Answer")
print("=" * 60)
print(answer)