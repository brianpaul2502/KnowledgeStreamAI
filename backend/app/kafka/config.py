import os

KAFKA_CONFIG = {
    "bootstrap.servers": os.getenv(
        "KAFKA_BOOTSTRAP_SERVERS",
        "localhost:29092"
    )
}

TOPIC_NAME = "document-uploaded"