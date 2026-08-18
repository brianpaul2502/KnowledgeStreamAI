from fastapi import APIRouter

from app.services.qdrant_service import client


router = APIRouter()


@router.get("/qdrant/health")
def qdrant_health():

    try:
        client.get_collections()

        return {
            "status": "Running"
        }

    except Exception as error:

        print(
            f"Qdrant health check failed: {error}"
        )

        return {
            "status": "Offline"
        }


@router.get("/qdrant/stats")
def qdrant_stats():

    try:

        collection = client.get_collection(
            "documents"
        )

        return {
            "status": "Running",
            "vectorsCount": collection.points_count,
        }

    except Exception as error:

        print(
            f"Qdrant stats failed: {error}"
        )

        return {
            "status": "Offline",
            "vectorsCount": 0,
        }