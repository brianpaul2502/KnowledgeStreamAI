from app.services.embedding_service import generate_embedding

text = """
Amazon Bedrock provides foundation models.
"""

embedding = generate_embedding(text)

print("Embedding Length:", len(embedding))

print()

print("First 10 values:")

print(embedding[:10])