# DistroViz — Manufacturing Distribution Dashboard

A local, zero-config dashboard for visualizing product distribution from plants to distribution centers. Built with FastAPI, React, SQLite, and Docker.

---

## Prerequisites

- [Docker](https://www.docker.com/products/docker-desktop/) (required)
- (Optional) [Git](https://git-scm.com/)

---

## Quick Start

1. **Clone the repository:**

   ```sh
   git clone <your-repo-url> distroviz
   cd distroviz
   ```

2. **Start the system:**

   ```sh
   ./run.sh
   # or on Windows:
   run.bat
   ```

   - The script will:
     - Create `.env` from `.env.example` if missing
     - Build all Docker images
     - Start backend and frontend containers
     - Wait for healthchecks
     - Print access URLs

3. **Access the app:**

   - Frontend: [http://localhost:3000](http://localhost:3000)
   - Backend API: [http://localhost:8000](http://localhost:8000)

---

## Stopping the System

```sh
docker-compose down
```

---

## Testing

- **Backend:**
  - Enter backend container: `docker exec -it distroviz-backend bash`
  - Run tests: `pytest`
- **Frontend:**
  - Enter frontend container: `docker exec -it distroviz-frontend sh`
  - Run: `npm run lint`

---

## API Endpoints

- `GET /health` — Health check
- `GET /api/plants` — List plants
- `GET /api/distribution-centers` — List distribution centers
- `GET /api/orders` — Paginated orders
- `POST /api/orders` — Create order
- `GET /api/kpis` — KPI metrics
- `GET /api/charts/units-by-month` — Units shipped by month
- `GET /api/charts/volume-by-plant` — Units by plant

---

## Environment Variables

See `.env.example` for all variables and descriptions. All services read from `.env`.

---

## Architecture

See [docs/architecture.md](docs/architecture.md) for a full system diagram and component breakdown.
