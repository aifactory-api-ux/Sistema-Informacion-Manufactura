# DEVELOPMENT PLAN: Sistema de Informacion Manufactura (DistroViz)

## 1. ARCHITECTURE OVERVIEW

**Components:**
1. **Frontend Dashboard (React/TypeScript)**: Single-page application with KPI cards, charts, orders table, and order creation form. Fully responsive with Tailwind CSS.
2. **Backend API (FastAPI)**: RESTful API serving KPI calculations, order management, and master data (plants, distribution centers).
3. **Database (SQLite)**: Local SQLite database with tables for plants, distribution centers, and orders.
4. **Shared Models**: TypeScript interfaces and Python Pydantic/SQLAlchemy models ensuring type safety across the stack.

**Key Models:**
- `Plant`: Manufacturing plants with id, name, location
- `DistributionCenter`: Distribution centers with id, name, region  
- `Order`: Shipping orders with status (pending, in_transit, delivered), quantities, dates, and foreign keys

**APIs:**
- `GET /api/plants`, `GET /api/distribution-centers` - Master data for form selectors
- `GET /api/orders` - Paginated orders with filtering
- `POST /api/orders` - Create new orders with validation
- `GET /api/kpis` - Calculated KPI metrics (total units, delivered rate, avg delivery time)
- `GET /api/charts/units-by-month` - 6-month trend data
- `GET /api/charts/volume-by-plant` - Plant volume distribution

**Folder Structure:**
```
distroviz/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── App.tsx
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── index.html
├── backend/
│   ├── src/
│   │   ├── api/
│   │   ├── models/
│   │   ├── services/
│   │   ├── database.py
│   │   └── main.py
│   ├── requirements.txt
│   └── alembic/
├── shared/
│   ├── types.ts
│   └── models.py
├── docker-compose.yml
├── .env.example
├── run.sh
├── run.bat
└── README.md
```

## 2. ACCEPTANCE CRITERIA

1. **Dashboard Loads**: Frontend loads at localhost:3000, displays 4 KPI cards (Total Units, Orders Delivered, Fulfillment Rate, Avg Delivery Time), two charts (line and bar), and paginated orders table.
2. **Order Creation**: Form with dynamic plant/distribution center selectors validates inputs locally; successful POST creates order in database; errors show toast notifications.
3. **Responsive Design**: Dashboard adapts to desktop (≥1024px), tablet (768px-1023px), and mobile (<768px) with appropriate layout changes.
4. **API Functionality**: All backend endpoints return correct data; KPI calculations match business rules; database persists data across restarts.
5. **Zero-Config Setup**: `./run.sh` builds and starts all services; all containers report healthy; app accessible at printed URL.

## 3. EXECUTABLE ITEMS

### ITEM 1: Foundation — Shared Models, Database Schema, Configuration
**Goal:** Create ALL shared code that other items will import: TypeScript interfaces, Python models, database schema, configuration, and seed data.
**Files to create:**
- `shared/types.ts` - TypeScript interfaces for Plant, DistributionCenter, Order, KPI, ChartData
- `shared/models.py` - SQLAlchemy models and Pydantic schemas for all entities
- `backend/src/database.py` - Database engine, session factory, base class
- `backend/src/models/__init__.py` - Export all models
- `backend/src/schemas/__init__.py` - Export all Pydantic schemas
- `backend/src/config.py` - Environment validation (database path, CORS origins)
- `backend/alembic/env.py` - Alembic migration environment
- `backend/alembic/versions/001_initial.py` - Initial migration with seed data
- `backend/requirements.txt` - All Python dependencies (fastapi, sqlalchemy, pydantic, alembic, uvicorn)
- `frontend/package.json` - React/TypeScript dependencies (react, typescript, recharts, tailwind, vite)
- `frontend/tsconfig.json` - TypeScript configuration
- `frontend/vite.config.ts` - Vite configuration with proxy to backend
- `frontend/tailwind.config.js` - Tailwind CSS configuration
**Tests required:**
- `backend/tests/test_models.py` - Test model relationships and constraints
- `backend/tests/test_schemas.py` - Test Pydantic validation
**Dependencies:** None
**Validation:** `cd backend && python -m pytest tests/test_models.py -v` passes

### ITEM 2: Backend Core — Database Layer and Seed Data
**Goal:** Implement database initialization, seed data insertion, and repository pattern for data access.
**Files to create:**
- `backend/src/repositories/plant_repository.py` - CRUD operations for plants
- `backend/src/repositories/distribution_center_repository.py` - CRUD for distribution centers
- `backend/src/repositories/order_repository.py` - CRUD for orders with pagination
- `backend/src/services/seed_service.py` - Insert initial plants and distribution centers
- `backend/src/services/kpi_service.py` - Calculate KPIs from order data
- `backend/src/services/chart_service.py` - Generate chart data (6-month trend, plant volume)
- `backend/scripts/seed_db.py` - CLI script to initialize database with seed data
**Tests required:**
- `backend/tests/test_repositories.py` - Test each repository's CRUD operations
- `backend/tests/test_kpi_service.py` - Test KPI calculations (fulfillment rate, avg delivery time)
**Dependencies:** Item 1
**Validation:** `cd backend && python scripts/seed_db.py` creates database with seed data; repositories can query data

### ITEM 3: Backend API — REST Endpoints and Business Logic
**Goal:** Implement FastAPI routers for all required endpoints with proper validation and error handling.
**Files to create:**
- `backend/src/api/plants.py` - GET /api/plants endpoint
- `backend/src/api/distribution_centers.py` - GET /api/distribution-centers endpoint
- `backend/src/api/orders.py` - GET/POST /api/orders endpoints with pagination and validation
- `backend/src/api/kpis.py` - GET /api/kpis endpoint
- `backend/src/api/charts.py` - GET /api/charts/units-by-month and /api/charts/volume-by-plant
- `backend/src/api/health.py` - GET /health endpoint
- `backend/src/main.py` - FastAPI app setup with CORS, routers, exception handlers
- `backend/src/middleware/error_handler.py` - Global error handling middleware
- `backend/src/validators/order_validator.py` - Business rule validation (delivery_date required when delivered)
**Tests required:**
- `backend/tests/test_api_plants.py` - Test plants endpoint returns seed data
- `backend/tests/test_api_orders.py` - Test order creation and listing
- `backend/tests/test_api_kpis.py` - Test KPI endpoint calculations
**Dependencies:** Item 1, Item 2
**Validation:** `cd backend && uvicorn src.main:app --reload` starts server; `curl http://localhost:8000/health` returns {status: "healthy"}

### ITEM 4: Frontend Foundation — Layout, Routing, API Services
**Goal:** Create React app foundation with layout components, API service layer, and shared hooks.
**Files to create:**
- `frontend/src/App.tsx` - Main app component with routing
- `frontend/src/main.tsx` - App entry point
- `frontend/src/index.css` - Tailwind CSS imports and base styles
- `frontend/src/layouts/DashboardLayout.tsx` - Responsive layout container
- `frontend/src/components/LoadingSpinner.tsx` - Loading indicator component
- `frontend/src/components/ErrorBanner.tsx` - API error banner component
- `frontend/src/components/Toast.tsx` - Toast notification component
- `frontend/src/hooks/useApi.ts` - Custom hook for API calls with error handling
- `frontend/src/services/api.ts` - Axios instance and API service functions
- `frontend/src/services/plantService.ts` - API calls for plants
- `frontend/src/services/orderService.ts` - API calls for orders
- `frontend/src/services/kpiService.ts` - API calls for KPIs
- `frontend/src/services/chartService.ts` - API calls for charts
**Tests required:**
- `frontend/tests/test_api.services.test.ts` - Test API service functions
- `frontend/tests/test_useApi.test.ts` - Test custom hook
**Dependencies:** Item 1
**Validation:** `cd frontend && npm run dev` starts dev server; app loads without errors

### ITEM 5: Frontend Dashboard — KPI Cards and Charts
**Goal:** Implement dashboard main view with 4 KPI cards, line chart (6-month trend), and bar chart (plant volume).
**Files to create:**
- `frontend/src/pages/DashboardPage.tsx` - Main dashboard page
- `frontend/src/components/KpiCard.tsx` - Reusable KPI card component
- `frontend/src/components/LineChart.tsx` - Recharts line chart for monthly trends
- `frontend/src/components/BarChart.tsx` - Recharts bar chart for plant volume
- `frontend/src/components/KpiGrid.tsx` - Responsive grid of 4 KPI cards
- `frontend/src/components/ChartContainer.tsx` - Container for charts with loading states
- `frontend/src/hooks/useKpis.ts` - Hook to fetch and manage KPI data
- `frontend/src/hooks/useCharts.ts` - Hook to fetch and manage chart data
**Tests required:**
- `frontend/tests/test_KpiCard.test.tsx` - Test KPI card renders correctly
- `frontend/tests/test_DashboardPage.test.tsx` - Test dashboard integration
**Dependencies:** Item 1, Item 4
**Validation:** Dashboard page displays all 4 KPI cards with values; charts render with sample data

### ITEM 6: Frontend Orders — Table and Creation Form
**Goal:** Implement paginated orders table with status badges and order creation form with validation.
**Files to create:**
- `frontend/src/pages/OrdersPage.tsx` - Orders management page
- `frontend/src/components/OrdersTable.tsx` - Paginated table with status badges
- `frontend/src/components/OrderForm.tsx` - Form with dynamic selectors and validation
- `frontend/src/components/StatusBadge.tsx` - Colored badge for order status
- `frontend/src/components/Pagination.tsx` - Pagination controls
- `frontend/src/validators/orderFormValidator.ts` - Form validation rules
- `frontend/src/hooks/useOrders.ts` - Hook to fetch and manage orders
- `frontend/src/hooks/useOrderForm.ts` - Hook to manage form state and submission
**Tests required:**
- `frontend/tests/test_OrdersTable.test.tsx` - Test table renders orders correctly
- `frontend/tests/test_OrderForm.test.tsx` - Test form validation and submission
**Dependencies:** Item 1, Item 4
**Validation:** Orders table shows 10 rows with pagination; form validates inputs and shows errors

### ITEM 7: Infrastructure & Deployment — Complete Docker Setup
**Goal:** Complete Docker setup — zero manual steps, runs with './run.sh'
**Files to create:**
- `docker-compose.yml` - Backend and frontend services with healthchecks
- `backend/Dockerfile` - Multi-stage Python build with non-root user
- `frontend/Dockerfile` - Multi-stage Node.js build with nginx
- `.env.example` - All environment variables with descriptions
- `.gitignore` - Exclude node_modules, dist, .env, __pycache__, *.pyc
- `.dockerignore` - Exclude development files
- `run.sh` - Validates Docker, builds, starts, waits healthy, prints URL
- `run.bat` - Windows equivalent
- `README.md` - Prerequisites | Clone | Run (./run.sh) | Test | Endpoints
- `docs/architecture.md` - System diagram and component descriptions
**Dependencies:** All previous items
**Validation:** `./run.sh` completes without errors; all services report healthy; frontend accessible at localhost:3000; backend API responds at localhost:8000
**CRITICAL:** Zero manual steps — clone → ./run.sh → working app