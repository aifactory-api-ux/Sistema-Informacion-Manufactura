# DistroViz Architecture

## System Overview

DistroViz is a local, containerized dashboard for manufacturing distribution analytics. It consists of a FastAPI backend, a React/TypeScript frontend, and a SQLite database, all orchestrated via Docker Compose for zero-config startup.

---

## Component Diagram

```
+-------------------+        +-------------------+        +-------------------+
|                   |        |                   |        |                   |
|   User Browser    | <----> |   Frontend (3000) | <----> |   Backend (8000)  |
|                   |        |  React + Vite     |        |  FastAPI + SQLite |
+-------------------+        +-------------------+        +-------------------+
```

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: FastAPI + SQLAlchemy + Pydantic + Alembic
- **Database**: SQLite (local file, volume-mounted)

---

## Component Descriptions

### 1. Frontend (React/Vite)
- **Port:** 3000
- **Build:** Vite
- **Features:**
  - Responsive dashboard UI
  - KPI cards, charts (Recharts), orders table, order creation form
  - API service layer for backend communication
  - Reads backend URL from `VITE_BACKEND_URL` env var
- **Deployment:**
  - Built in Docker multi-stage, served via Vite preview server
  - Healthcheck: `/` (root)

### 2. Backend (FastAPI)
- **Port:** 8000
- **Features:**
  - REST API for plants, distribution centers, orders, KPIs, charts
  - SQLite DB via SQLAlchemy ORM
  - Alembic migrations auto-run on startup
  - CORS origins from env var
- **Deployment:**
  - Runs Alembic migrations, then starts Uvicorn
  - Healthcheck: `/health`

### 3. Database (SQLite)
- **File:** `distroviz.db` (volume-mounted)
- **Schema:**
  - `plants`, `distribution_centers`, `orders`
  - Seeded with demo data on first migration

---

## Startup Flow

1. `run.sh` ensures `.env` exists, checks Docker, builds images
2. `docker-compose up` starts backend (runs migrations, then API)
3. Backend healthcheck (`/health`) must pass before frontend starts
4. Frontend healthcheck (`/`) must pass before reporting ready
5. User accesses dashboard at [http://localhost:3000](http://localhost:3000)

---

## Healthchecks & Dependencies

- **Backend**: Waits for DB file, runs migrations, then serves API
- **Frontend**: Waits for backend to be healthy before starting
- **All healthchecks**: Use `curl` to check HTTP endpoints

---

## Environment Variables

All configuration is via `.env` (auto-created from `.env.example`):
- `DISTROVIZ_DB_PATH` — SQLite DB file path
- `DISTROVIZ_CORS_ORIGINS` — Allowed CORS origins
- `VITE_BACKEND_URL` — Backend API URL for frontend

---

## Volumes & Persistence

- SQLite DB is volume-mounted to persist data across restarts
- Source code is mounted for live reload in development

---

## Extensibility

- Modular backend and frontend codebases
- Shared models/interfaces for type safety
- Easily portable to other DBs or cloud if needed
