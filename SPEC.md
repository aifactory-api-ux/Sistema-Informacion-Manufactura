# SPEC.md

## 1. TECHNOLOGY STACK
- Python 3.11
- FastAPI 0.104.1
- SQLAlchemy 2.0.23
- Pydantic 2.5.0
- Alembic 1.12.1
- Uvicorn 0.24.0
- SQLite 3.40.0
- React 18.2.0
- TypeScript 5.2.2
- Vite 5.0.8
- Recharts 2.10.3
- Tailwind CSS 3.3.6
- Axios 1.6.2

## 2. DATA CONTRACTS

**Python Pydantic Schemas (backend/src/schemas/):**
```python
# Plant schemas
class PlantBase(BaseModel):
    name: str
    location: str

class PlantCreate(PlantBase):
    pass

class Plant(PlantBase):
    id: int
    class Config:
        from_attributes = True

# DistributionCenter schemas
class DistributionCenterBase(BaseModel):
    name: str
    region: str

class DistributionCenterCreate(DistributionCenterBase):
    pass

class DistributionCenter(DistributionCenterBase):
    id: int
    class Config:
        from_attributes = True

# Order schemas
class OrderBase(BaseModel):
    plant_id: int
    distribution_center_id: int
    units_shipped: int
    order_date: date
    status: str  # "pending", "in_transit", "delivered"
    delivery_date: Optional[date] = None

class OrderCreate(OrderBase):
    pass

class Order(OrderBase):
    id: int
    plant: Plant
    distribution_center: DistributionCenter
    class Config:
        from_attributes = True

# KPI schema
class KPI(BaseModel):
    total_units: int
    orders_delivered: int
    fulfillment_rate: float
    avg_delivery_time_days: float

# Chart data schemas
class MonthlyUnitsData(BaseModel):
    month: str
    units: int

class PlantVolumeData(BaseModel):
    plant_name: str
    total_units: int

# Pagination schema
class PaginatedResponse(BaseModel):
    items: List[Order]
    total: int
    page: int
    per_page: int
    total_pages: int
```

**TypeScript Interfaces (shared/types.ts):**
```typescript
// Plant interfaces
interface Plant {
    id: number;
    name: string;
    location: string;
}

interface PlantCreate {
    name: string;
    location: string;
}

// DistributionCenter interfaces
interface DistributionCenter {
    id: number;
    name: string;
    region: string;
}

interface DistributionCenterCreate {
    name: string;
    region: string;
}

// Order interfaces
interface Order {
    id: number;
    plant_id: number;
    distribution_center_id: number;
    units_shipped: number;
    order_date: string; // ISO date string
    status: 'pending' | 'in_transit' | 'delivered';
    delivery_date: string | null; // ISO date string
    plant: Plant;
    distribution_center: DistributionCenter;
}

interface OrderCreate {
    plant_id: number;
    distribution_center_id: number;
    units_shipped: number;
    order_date: string;
    status: 'pending' | 'in_transit' | 'delivered';
    delivery_date?: string | null;
}

// KPI interface
interface KPI {
    total_units: number;
    orders_delivered: number;
    fulfillment_rate: number;
    avg_delivery_time_days: number;
}

// Chart data interfaces
interface MonthlyUnitsData {
    month: string;
    units: number;
}

interface PlantVolumeData {
    plant_name: string;
    total_units: number;
}

// Pagination interface
interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    per_page: number;
    total_pages: number;
}
```

## 3. API ENDPOINTS

**GET /health**
- Method: GET
- Path: `/health`
- Request Body: None
- Response: `{"status": "healthy"}`

**GET /api/plants**
- Method: GET
- Path: `/api/plants`
- Request Body: None
- Response: `List[Plant]`

**GET /api/distribution-centers**
- Method: GET
- Path: `/api/distribution-centers`
- Request Body: None
- Response: `List[DistributionCenter]`

**GET /api/orders**
- Method: GET
- Path: `/api/orders`
- Query Parameters: `page: int = 1`, `per_page: int = 10`, `status: Optional[str] = None`
- Request Body: None
- Response: `PaginatedResponse[Order]`

**POST /api/orders**
- Method: POST
- Path: `/api/orders`
- Request Body: `OrderCreate`
- Response: `Order`

**GET /api/kpis**
- Method: GET
- Path: `/api/kpis`
- Request Body: None
- Response: `KPI`

**GET /api/charts/units-by-month**
- Method: GET
- Path: `/api/charts/units-by-month`
- Request Body: None
- Response: `List[MonthlyUnitsData]`

**GET /api/charts/volume-by-plant**
- Method: GET
- Path: `/api/charts/volume-by-plant`
- Request Body: None
- Response: `List[PlantVolumeData]`

## 4. FILE STRUCTURE
```
distroviz/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── ErrorBanner.tsx
│   │   │   ├── Toast.tsx
│   │   │   ├── KpiCard.tsx
│   │   │   ├── LineChart.tsx
│   │   │   ├── BarChart.tsx
│   │   │   ├── KpiGrid.tsx
│   │   │   ├── ChartContainer.tsx
│   │   │   ├── OrdersTable.tsx
│   │   │   ├── OrderForm.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   └── Pagination.tsx
│   │   ├── pages/
│   │   │   ├── DashboardPage.tsx
│   │   │   └── OrdersPage.tsx
│   │   ├── hooks/
│   │   │   ├── useApi.ts
│   │   │   ├── useKpis.ts
│   │   │   ├── useCharts.ts
│   │   │   ├── useOrders.ts
│   │   │   └── useOrderForm.ts
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   ├── plantService.ts
│   │   │   ├── orderService.ts
│   │   │   ├── kpiService.ts
│   │   │   └── chartService.ts
│   │   ├── layouts/
│   │   │   └── DashboardLayout.tsx
│   │   ├── validators/
│   │   │   └── orderFormValidator.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── tests/
│   │   ├── test_api.services.test.ts
│   │   ├── test_useApi.test.ts
│   │   ├── test_KpiCard.test.tsx
│   │   ├── test_DashboardPage.test.tsx
│   │   ├── test_OrdersTable.test.tsx
│   │   └── test_OrderForm.test.tsx
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── index.html
├── backend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── plants.py
│   │   │   ├── distribution_centers.py
│   │   │   ├── orders.py
│   │   │   ├── kpis.py
│   │   │   ├── charts.py
│   │   │   └── health.py
│   │   ├── models/
│   │   │   └── __init__.py
│   │   ├── schemas/
│   │   │   └── __init__.py
│   │   ├── repositories/
│   │   │   ├── plant_repository.py
│   │   │   ├── distribution_center_repository.py
│   │   │   └── order_repository.py
│   │   ├── services/
│   │   │   ├── seed_service.py
│   │   │   ├── kpi_service.py
│   │   │   └── chart_service.py
│   │   ├── middleware/
│   │   │   └── error_handler.py
│   │   ├── validators/
│   │   │   └── order_validator.py
│   │   ├── database.py
│   │   ├── config.py
│   │   └── main.py
│   ├── alembic/
│   │   ├── versions/
│   │   │   └── 001_initial.py
│   │   └── env.py
│   ├── scripts/
│   │   └── seed_db.py
│   ├── tests/
│   │   ├── test_models.py
│   │   ├── test_schemas.py
│   │   ├── test_repositories.py
│   │   ├── test_kpi_service.py
│   │   ├── test_api_plants.py
│   │   ├── test_api_orders.py
│   │   └── test_api_kpis.py
│   └── requirements.txt
├── shared/
│   ├── types.ts
│   └── models.py
├── docker-compose.yml
├── .env.example
├── run.sh
├── run.bat
└── README.md
```

## 5. ENVIRONMENT VARIABLES
- `DATABASE_URL`: string, SQLite database file path, example: `sqlite:///./distroviz.db`
- `CORS_ORIGINS`: string, Comma-separated list of allowed CORS origins, example: `http://localhost:3000,http://localhost:8000`
- `BACKEND_PORT`: integer, Port for FastAPI backend server, example: `8000`
- `FRONTEND_PORT`: integer, Port for Vite dev server, example: `3000`

## 6. IMPORT CONTRACTS

**From shared/models.py:**
```python
from shared.models import Plant, DistributionCenter, Order, Base
```

**From shared/types.ts:**
```typescript
import { Plant, DistributionCenter, Order, OrderCreate, KPI, MonthlyUnitsData, PlantVolumeData, PaginatedResponse } from '../shared/types';
```

**From backend/src/models/__init__.py:**
```python
from backend.src.models.plant import Plant
from backend.src.models.distribution_center import DistributionCenter
from backend.src.models.order import Order
```

**From backend/src/schemas/__init__.py:**
```python
from backend.src.schemas.plant import Plant, PlantCreate
from backend.src.schemas.distribution_center import DistributionCenter, DistributionCenterCreate
from backend.src.schemas.order import Order, OrderCreate
from backend.src.schemas.kpi import KPI
from backend.src.schemas.charts import MonthlyUnitsData, PlantVolumeData
from backend.src.schemas.pagination import PaginatedResponse
```

**From frontend/src/services/api.ts:**
```typescript
import { api } from '../services/api';
```

**From frontend/src/services/plantService.ts:**
```typescript
import { getPlants } from '../services/plantService';
```

**From frontend/src/services/orderService.ts:**
```typescript
import { getOrders, createOrder } from '../services/orderService';
```

**From frontend/src/services/kpiService.ts:**
```typescript
import { getKPIs } from '../services/kpiService';
```

**From frontend/src/services/chartService.ts:**
```typescript
import { getMonthlyUnitsData, getPlantVolumeData } from '../services/chartService';
```

## 7. FRONTEND STATE & COMPONENT CONTRACTS

**React Hooks:**
- `useApi()` → `{ data, loading, error, execute }`
- `useKpis()` → `{ kpis, loading, error, refetch }`
- `useCharts()` → `{ monthlyData, plantVolumeData, loading, error, refetch }`
- `useOrders()` → `{ orders, pagination, loading, error, fetchOrders, createOrder, deletingId }`
- `useOrderForm()` → `{ formData, errors, loading, handleChange, handleSubmit, resetForm }`

**Component Props/Inputs:**
- `KpiCard` props: `{ title: string, value: string | number, description: string, icon: React.ReactNode }`
- `LineChart` props: `{ data: MonthlyUnitsData[], loading: boolean }`
- `BarChart` props: `{ data: PlantVolumeData[], loading: boolean }`
- `KpiGrid` props: `{ kpis: KPI, loading: boolean }`
- `ChartContainer` props: `{ title: string, children: React.ReactNode, loading: boolean }`
- `OrdersTable` props: `{ orders: Order[], pagination: { page: number, totalPages: number }, loading: boolean, onPageChange: (page: number) => void, onDelete: (id: number) => void, deletingId: number | null }`
- `OrderForm` props: `{ plants: Plant[], distributionCenters: DistributionCenter[], loading: boolean, onSubmit: (data: OrderCreate) => Promise<void> }`
- `StatusBadge` props: `{ status: 'pending' | 'in_transit' | 'delivered' }`
- `Pagination` props: `{ currentPage: number, totalPages: number, onPageChange: (page: number) => void }`
- `LoadingSpinner` props: `{ size?: 'small' | 'medium' | 'large' }`
- `ErrorBanner` props: `{ message: string, onRetry?: () => void }`
- `Toast` props: `{ message: string, type: 'success' | 'error' | 'info', onClose: () => void }`
- `DashboardLayout` props: `{ children: React.ReactNode }`

## 8. FILE EXTENSION CONVENTION
- Frontend files use `.tsx` for React components and `.ts` for TypeScript files.
- This is a TypeScript project for the frontend and Python for the backend.
- Entry point: `/frontend/src/main.tsx` (TypeScript project — all frontend files use `.tsx/.ts`)
- Backend entry point: `/backend/src/main.py` (Python project — all backend files use `.py`)