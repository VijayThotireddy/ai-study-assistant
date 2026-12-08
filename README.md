# StudyAI — AI Study Notes & PDF Q&A Assistant

A full-stack document question-answering application that retrieves relevant excerpts from uploaded PDF notes and uses Gemini to generate grounded answers with page-level source context. Built as a portfolio project demonstrating retrieval-augmented generation (RAG), vector embeddings, REST APIs and authenticated multi-user workflows.

## Features

- Register and sign in using JWT authentication.
- Upload text-based PDFs (up to 10 MiB), extract text and index overlapping, word-aware chunks.
- Ask questions about a selected document using semantic retrieval and Gemini.
- Expand source chunks to inspect retrieved text and page numbers.
- Reopen documents and their saved question/answer history.
- Delete documents and their associated vector data through the application API.
- Responsive React dashboard with Markdown answers and loading/error states.

## Architecture

```mermaid
flowchart LR
    U[Browser] --> R[React + Tailwind CSS]
    R -->|REST / JWT| D[Django REST Framework]
    D --> P[(PostgreSQL)]
    D --> S[RAG service]
    S --> X[pypdf / word-aware chunking]
    X --> C[(Persistent ChromaDB)]
    S -->|Semantic query| C
    C -->|Retrieved text and page metadata| S
    S -->|Question + selected excerpts| G[Gemini API]
    G --> S
    S --> D
```

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, JavaScript, Vite, Tailwind CSS v4, Axios, Lucide, React Markdown |
| Backend | Python 3.13, Django, Django REST Framework, Simple JWT |
| Relational database | PostgreSQL 16 |
| Vector store | ChromaDB PersistentClient, default local embedding function |
| Document processing | pypdf |
| LLM | Gemini via google-genai; model configurable in environment |
| Infrastructure | Dockerfiles, Compose, Nginx (configuration prepared; full container run not verified) |

## Screenshots

<!-- Replace or remove entries whose filenames differ from your actual screenshots. -->
| Login | Dashboard |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) |

![AI chat](docs/screenshots/ai-chat.png)

![Retrieved source chunks](docs/screenshots/source-chunks.png)

## Local setup (Windows PowerShell)

Prerequisites: Python 3.13 (matching the development environment), a supported Node.js LTS version, PostgreSQL, Git and a Gemini API key. Use the versions in the project's actual dependency lock files. Create a PostgreSQL database named `studyai_db` and ensure the configured database user has access.

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Create `backend/.env` (never commit the actual file):

```dotenv
SECRET_KEY=replace_with_random_secret
DEBUG=True
DB_NAME=studyai_db
DB_USER=postgres
DB_PASSWORD=replace_with_local_password
DB_HOST=localhost
DB_PORT=5432
GEMINI_API_KEY=replace_with_your_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

The model above was the replacement used during development; select a model available to your own API project. Free-tier availability and quotas are not guaranteed. Generate a fresh secret with `python -c "import secrets; print(secrets.token_urlsafe(64))"`.

```powershell
python manage.py migrate
python manage.py check
python manage.py runserver
```

In a separate terminal, from the repository root:

```powershell
cd frontend
npm ci
```

Create `frontend/.env` with `VITE_API_URL=http://127.0.0.1:8000/api`, then run `npm run dev`. Open http://localhost:5173 and register a test user. The first PDF upload may download the local embedding model. An internet connection is required for Gemini calls.

## API reference

Base URL: `http://127.0.0.1:8000/api`. Protected requests require `Authorization: Bearer <access_token>`.

| Method | Path | Input | Success |
|---|---|---|---|
| POST | `/auth/register/` | username, email, password | 201 |
| POST | `/auth/login/` | username, password | 200 |
| POST | `/auth/token/refresh/` | refresh token | 200 |
| GET | `/documents/` | — | 200 |
| POST | `/documents/upload/` | multipart `file` | 201 |
| POST | `/documents/{id}/ask/` | JSON `question` | 201 |
| GET | `/documents/{id}/history/` | — | 200 |
| DELETE | `/documents/{id}/delete/` | — | 204 |

## RAG pipeline

1. Validate PDF, extract text page by page and normalize whitespace.
2. Split on word boundaries into approximately 1,200-character chunks with about 200 characters of overlap.
3. Store chunks and embeddings in ChromaDB with `user_id`, `document_id`, `page_number` and `chunk_index`.
4. Embed the question; retrieve up to eight chunks filtered by authenticated user and selected document.
5. Send the question and retrieved context to Gemini, instructing it to answer only from the excerpts and cite page numbers.
6. Save answer and retrieved sources in PostgreSQL; display them in React.

## Security and limitations

- Django validates ownership before document-specific operations; vector queries also filter both identifiers.
- Passwords are hashed by Django. JWTs are stored in sessionStorage in the current frontend; expiration requires re-login. This is not a hardened production authentication architecture.
- Source chunks are retrieved evidence, not independently verified proof of each claim. RAG reduces but does not eliminate hallucinations. The current pipeline has no reranker or calibrated rejection threshold.
- Text-only extraction does not OCR scanned documents or reliably preserve complex layouts. Uploaded original files are not permanently archived in the current design.
- Questions are independent retrieval requests; saved history does not imply conversational memory. Summary requests retrieve only a subset of the document.
- Retrieved text is transmitted to Gemini; do not submit confidential material without appropriate consent and provider review.
- Docker build attempts encountered network timeouts; container startup and persistence have not been validated. Cloud deployment is not completed. Do not claim a live deployment or measured accuracy without evidence.
