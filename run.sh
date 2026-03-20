#!/bin/sh
set -e

# 1. Ensure .env exists
if [ ! -f .env ]; then
  cp .env.example .env
  echo '✓ .env created from .env.example'
fi

# 2. Check Docker is running
if ! docker info > /dev/null 2>&1; then
  echo "[ERROR] Docker is not running. Please start Docker Desktop or your Docker daemon."
  exit 1
fi

# 3. Build and start containers
echo '🔄 Building and starting DistroViz containers...'
docker-compose up --build -d

# 4. Wait for backend health
printf '⏳ Waiting for backend to become healthy'
for i in $(seq 1 30); do
  STATUS=$(docker inspect --format='{{.State.Health.Status}}' distroviz-backend 2>/dev/null || echo "none")
  if [ "$STATUS" = "healthy" ]; then
    echo "\n✓ Backend healthy"
    break
  fi
  printf '.'
  sleep 2
done
if [ "$STATUS" != "healthy" ]; then
  echo "\n[ERROR] Backend failed to become healthy. Check logs with 'docker-compose logs backend'"
  exit 1
fi

# 5. Wait for frontend health
printf '⏳ Waiting for frontend to become healthy'
for i in $(seq 1 30); do
  STATUS=$(docker inspect --format='{{.State.Health.Status}}' distroviz-frontend 2>/dev/null || echo "none")
  if [ "$STATUS" = "healthy" ]; then
    echo "\n✓ Frontend healthy"
    break
  fi
  printf '.'
  sleep 2
done
if [ "$STATUS" != "healthy" ]; then
  echo "\n[ERROR] Frontend failed to become healthy. Check logs with 'docker-compose logs frontend'"
  exit 1
fi

# 6. Print access URLs
BACKEND_URL="http://localhost:8000"
FRONTEND_URL="http://localhost:3000"
echo "\n🚀 DistroViz is running!"
echo "  Frontend:  $FRONTEND_URL"
echo "  Backend:   $BACKEND_URL"
echo "\nTo stop: docker-compose down"
