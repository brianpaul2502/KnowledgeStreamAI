# KnowledgeStream AI

KnowledgeStream AI is an enterprise-style document intelligence and RAG application that lets users upload documents and ask questions about their content using Gemini.

The project combines a React/TypeScript frontend, FastAPI backend, Kafka-based asynchronous processing, embeddings, Qdrant vector search, and Gemini-powered answer generation.

## Architecture

```text
                    React + TypeScript
                           |
                           v
                    FastAPI Backend
                      /          \
                     /            \
              Document Upload     Chat
                    |               |
                    v               v
                  Kafka          Embedding
                    |               |
                    v               v
               Kafka Consumer      Qdrant
                    |               |
                    v               v
              PDF Processing      Context
                    |               |
                    +-------+-------+
                            |
                            v
                          Gemini
                            |
                            v
                         Answer
```

## Features

- React + TypeScript frontend
- FastAPI REST API
- PDF document upload and management
- Document-specific chat
- Retrieval-Augmented Generation (RAG)
- Text chunking and embeddings
- Qdrant vector database
- Gemini-powered answer generation
- Gemini temporary-error retry handling
- Kafka document-upload events
- Kafka consumer for asynchronous document indexing
- Dashboard with document and backend metrics
- Analytics page
- Dockerized development environment
- Docker Compose orchestration

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Material UI (MUI)
- Axios
- React Router

### Backend

- Python
- FastAPI
- Pydantic
- Google Gemini
- Qdrant Python Client
- Confluent Kafka

### Infrastructure

- Docker
- Docker Compose
- Apache Kafka
- Qdrant

## Project Structure

```text
KnowledgeStreamAI/
|
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.tsx
│   └── package.json
|
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── kafka/
│   │   ├── routes/
│   │   ├── services/
│   │   └── main.py
│   ├── uploads/
│   └── requirements.txt
|
├── docker-compose.yml
├── Dockerfile
└── README.md
```

## How It Works

### 1. Upload

A user uploads a PDF through the React frontend.

The FastAPI backend:

1. Saves the document.
2. Creates a `document-uploaded` Kafka event.
3. Returns the upload response.

### 2. Kafka Processing

The Kafka consumer listens to the `document-uploaded` topic.

When an event is received, the consumer:

1. Finds the uploaded PDF.
2. Extracts the document text.
3. Splits the text into chunks.
4. Generates embeddings.
5. Stores the vectors and document metadata in Qdrant.

This keeps document indexing asynchronous and separate from the upload request.

### 3. RAG Chat

When a user asks a question:

1. The question is converted into an embedding.
2. Qdrant searches for the most relevant document chunks.
3. The retrieved chunks become the RAG context.
4. The context and question are sent to Gemini.
5. Gemini generates the answer.
6. The answer is returned to the React application.

The application is instructed to answer using the retrieved document context and to indicate when the requested information cannot be found.

## Docker Services

The Docker Compose environment contains:

| Service | Purpose | Port |
|---|---|---|
| `backend` | FastAPI API | `8000` |
| `consumer` | Kafka document processor | - |
| `kafka` | Event streaming | `9092` / `29092` |
| `qdrant` | Vector database | `6333` |

Inside Docker, the backend and consumer connect to Kafka using:

```text
kafka:9092
```

and to Qdrant using:

```text
qdrant:6333
```

## Environment Variables

Create the required environment configuration for the backend.

Example:

```env
GEMINI_API_KEY=your_gemini_api_key
KAFKA_BOOTSTRAP_SERVERS=kafka:9092
QDRANT_HOST=qdrant
```

Do **not** commit real API keys or secrets to Git.

## Running the Project

### Start the backend infrastructure

From the project root:

```bash
docker compose up -d --build
```

Check the running services:

```bash
docker compose ps
```

View backend logs:

```bash
docker compose logs -f backend
```

View Kafka consumer logs:

```bash
docker compose logs -f consumer
```

### Start the frontend

From the `frontend` directory:

```bash
npm install
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

The FastAPI backend runs on:

```text
http://localhost:8000
```

FastAPI Swagger documentation:

```text
http://localhost:8000/docs
```

## Example Flow

```text
User uploads report.pdf
        |
        v
FastAPI saves report.pdf
        |
        v
Kafka: document-uploaded
        |
        v
Consumer receives event
        |
        v
Extract PDF text
        |
        v
Create chunks
        |
        v
Generate embeddings
        |
        v
Store vectors in Qdrant
        |
        v
User asks:
"What is this report about?"
        |
        v
Generate question embedding
        |
        v
Qdrant similarity search
        |
        v
Retrieve relevant chunks
        |
        v
Gemini generates answer
        |
        v
Answer displayed in React
```

## Error Handling

Gemini availability can temporarily fluctuate. The RAG service retries Gemini requests before returning a graceful temporary-unavailability message.

This prevents a temporary Gemini `503` from causing the entire `/chat` endpoint to fail.

## Current Scope

The current version focuses on the core enterprise document intelligence flow:

- Document ingestion
- Event-driven processing
- Vector indexing
- Retrieval
- RAG answer generation
- Basic monitoring/analytics
- Containerized deployment

Additional production capabilities such as authentication, advanced observability, distributed scaling, and more extensive automated testing can be added later.

## Security Notes

Before publishing the repository:

- Never commit `.env` files containing secrets.
- Never commit Gemini API keys.
- Review uploaded documents before committing anything.
- Add appropriate entries to `.gitignore`.
- Use environment variables for credentials and service configuration.

## Author

**Brian Paul**

KnowledgeStream AI — Enterprise Document Intelligence / RAG Platform
