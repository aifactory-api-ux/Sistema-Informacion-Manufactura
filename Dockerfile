# Multi-stage build for DistroViz (backend + frontend)
# --- Builder stage: frontend ---
FROM node:20.11.1-alpine AS frontend-builder
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm install --frozen-lockfile || npm install # fallback for lockfile issues
COPY frontend/ ./
RUN npm run build

# --- Builder stage: backend ---
FROM python:3.11-slim AS backend-builder
WORKDIR /backend
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir --upgrade pip && pip install --no-cache-dir -r requirements.txt
COPY backend/ ./
COPY shared/ /backend/shared/

# --- Runtime stage ---
FROM python:3.11-slim AS runtime
# Create non-root user
RUN useradd -m appuser
WORKDIR /app

# Backend
COPY --from=backend-builder /backend /app/backend
COPY --from=backend-builder /backend/shared /app/shared

# Frontend static build
COPY --from=frontend-builder /frontend/dist /app/frontend/dist

# Install runtime dependencies
RUN pip install --no-cache-dir --upgrade pip && pip install --no-cache-dir -r /app/backend/requirements.txt

# Install curl for healthcheck
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

# Set permissions
RUN chown -R appuser:appuser /app
USER appuser

# Expose ports
EXPOSE 8000
EXPOSE 3000

# Entrypoint: run migrations, then start backend
CMD ["sh", "-c", "cd /app/backend && alembic upgrade head && uvicorn src.main:app --host 0.0.0.0 --port 8000"]
