from qdrant_client import QdrantClient
from qdrant_client.models import Distance
from qdrant_client.models import VectorParams
from qdrant_client.models import PointStruct
from qdrant_client.models import (
    Filter,
    FieldCondition,
    MatchValue,
    FilterSelector,
)

import os

QDRANT_HOST = os.getenv("QDRANT_HOST", "localhost")

client = QdrantClient(
    host=QDRANT_HOST,
    port=6333,
)


COLLECTION_NAME = "documents"


def create_collection(vector_size: int):
    collections = client.get_collections().collections

    names = [collection.name for collection in collections]

    if COLLECTION_NAME in names:
        print("Collection already exists.")
        return

    client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=VectorParams(
            size=vector_size,
            distance=Distance.COSINE,
        ),
    )

    print("Collection created successfully.")


def store_embedding(
    point_id,
    embedding,
    text,
    document_name,
):
    client.upsert(
        collection_name=COLLECTION_NAME,
        points=[
            PointStruct(
                id=point_id,
                vector=embedding,
                payload={
                    "document": document_name,
                    "text": text,
                }
            )
        ],
    )

    print(f"Stored chunk {point_id}")

def delete_document_embeddings(document_name: str):

    client.delete(
        collection_name=COLLECTION_NAME,
        points_selector=FilterSelector(
            filter=Filter(
                must=[
                    FieldCondition(
                        key="document",
                        match=MatchValue(
                            value=document_name,
                        ),
                    )
                ]
            )
        ),
    )

    print(
        f"Deleted existing vectors for {document_name}"
    )

def search_embeddings(
    query_embedding,
    limit=5,
    document_name=None,
):
    query_filter = None

    if document_name:
        query_filter = Filter(
            must=[
                FieldCondition(
                    key="document",
                    match=MatchValue(
                        value=document_name,
                    ),
                )
            ]
        )

    results = client.query_points(
        collection_name=COLLECTION_NAME,
        query=query_embedding,
        query_filter=query_filter,
        limit=limit,
    )

    return results.points