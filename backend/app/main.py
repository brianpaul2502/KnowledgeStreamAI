from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.upload import router as upload_router
from app.api.documents import router as documents_router
from app.api.chat import router as chat_router
from app.routes.metrics import router as metrics_router
from app.routes.kafka import router as kafka_router
from app.routes.qdrant import router as qdrant_router

app = FastAPI(
    title="KnowledgeStream AI",
    description="Real-Time Enterprise Knowledge Assistant",
    version="1.0.0"
)

app.include_router(chat_router)
app.include_router(upload_router)
app.include_router(documents_router)
app.include_router(metrics_router)
app.include_router(kafka_router)
app.include_router(qdrant_router)
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "project": "KnowledgeStream AI",
        "status": "Running",
        "version": "1.0.0"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }