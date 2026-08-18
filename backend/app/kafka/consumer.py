import json
import os

from confluent_kafka import Consumer

from app.kafka.config import KAFKA_CONFIG, TOPIC_NAME
from app.services.indexing_service import index_document

consumer_config = {
    **KAFKA_CONFIG,
    "group.id": "document-processor",
    "auto.offset.reset": "earliest",
}

consumer = Consumer(consumer_config)

consumer.subscribe([TOPIC_NAME])

print("=" * 60)
print("Kafka Consumer Started")
print(f"Listening to topic: {TOPIC_NAME}")
print("=" * 60)

try:
    while True:
        msg = consumer.poll(1.0)

        if msg is None:
            continue

        if msg.error():
            print(msg.error())
            continue

        event = json.loads(msg.value().decode("utf-8"))

        print("\nReceived Event")
        print(event)

        filename = event["filename"]

        pdf_path = os.path.join("uploads", filename)

        index_document(pdf_path)

except KeyboardInterrupt:
    print("\nStopping Consumer...")

finally:
    consumer.close()