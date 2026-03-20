@echo off
REM 1. Ensure .env exists
IF NOT EXIST .env (
  copy .env.example .env
  echo ✓ .env created from .env.example
)

REM 2. Check Docker is running
where docker >nul 2>nul
IF ERRORLEVEL 1 (
  echo [ERROR] Docker is not installed or not in PATH.
  exit /b 1
)

REM 3. Build and start containers
echo 🔄 Building and starting DistroViz containers...
docker-compose up --build -d

REM 4. Wait for backend health
setlocal enabledelayedexpansion
set COUNT=0
:wait_backend
for /f "tokens=*" %%i in ('docker inspect --format="{{.State.Health.Status}}" distroviz-backend 2^>nul') do set STATUS=%%i
if "%STATUS%"=="healthy" (
  echo ✓ Backend healthy
) else (
  set /a COUNT+=1
  if !COUNT! geq 30 (
    echo [ERROR] Backend failed to become healthy. Check logs with 'docker-compose logs backend'
    exit /b 1
  )
  timeout /t 2 >nul
  goto wait_backend
)

REM 5. Wait for frontend health
set COUNT=0
:wait_frontend
for /f "tokens=*" %%i in ('docker inspect --format="{{.State.Health.Status}}" distroviz-frontend 2^>nul') do set STATUS=%%i
if "%STATUS%"=="healthy" (
  echo ✓ Frontend healthy
) else (
  set /a COUNT+=1
  if !COUNT! geq 30 (
    echo [ERROR] Frontend failed to become healthy. Check logs with 'docker-compose logs frontend'
    exit /b 1
  )
  timeout /t 2 >nul
  goto wait_frontend
)

REM 6. Print access URLs
echo.
echo 🚀 DistroViz is running!
echo   Frontend:  http://localhost:3000
echo   Backend:   http://localhost:8000
echo.
echo To stop: docker-compose down
