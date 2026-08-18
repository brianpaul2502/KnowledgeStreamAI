from app.services.embedding_service import generate_embedding
from app.services.qdrant_service import search_embeddings

question = "What is Docker?"

query_embedding = generate_embedding(question)

results = search_embeddings(query_embedding)

print("=" * 60)
print("Search Results")
print("=" * 60)

for result in results:

    print()

    print("Score:")
    print(result.score)

    print()

    print("Text:")
    print(result.payload["text"])

    print("-" * 60)