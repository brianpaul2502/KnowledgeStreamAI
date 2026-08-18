from fastapi import APIRouter
from confluent_kafka import Producer

from app.kafka.config import KAFKA_CONFIG


router = APIRouter()


@router.get("/kafka/health")
def kafka_health():

    producer = None

    try:
        producer = Producer(KAFKA_CONFIG)

        metadata = producer.list_topics(
            timeout=3
        )

        if metadata.brokers:
            return {
                "status": "Running",
                "brokers": len(metadata.brokers),
            }

        return {
            "status": "Offline",
        }

    except Exception as error:
        print(
            f"Kafka health check failed: {error}"
        )

        return {
            "status": "Offline",
        }

    finally:
        if producer:
            producer.flush(1)