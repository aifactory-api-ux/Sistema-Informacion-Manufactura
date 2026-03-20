# API_CONTRACT.md

## Endpoints

### GET /health
- **Method:** GET
- **Path:** `/health`
- **Request Body:** None
- **Response Body:** `{"status": "healthy"}`
- **Status Codes:** 200
- **Auth Required:** No

### GET /api/plants
- **Method:** GET
- **Path:** `/api/plants`
- **Request Body:** None
- **Response Body:** `List[Plant]`
- **Status Codes:** 200
- **Auth Required:** No

### GET /api/distribution-centers
- **Method:** GET
- **Path:** `/api/distribution-centers`
- **Request Body:** None
- **Response Body:** `List[DistributionCenter]`
- **Status Codes:** 200
- **Auth Required:** No

### GET /api/orders
- **Method:** GET
- **Path:** `/api/orders`
- **Query Parameters:** `page: int = 1`, `per_page: int = 10`, `status: Optional[str] = None`
- **Request Body:** None
- **Response Body:** `PaginatedResponse[Order]`
- **Status Codes:** 200
- **Auth Required:** No

### POST /api/orders
- **Method:** POST
- **Path:** `/api/orders`
- **Request Body:** `OrderCreate`
- **Response Body:** `Order`
- **Status Codes:** 201
- **Auth Required:** No

### GET /api/kpis
- **Method:** GET
- **Path:** `/api/kpis`
- **Request Body:** None
- **Response Body:** `KPI`
- **Status Codes:** 200
- **Auth Required:** No

### GET /api/charts/units-by-month
- **Method:** GET
- **Path:** `/api/charts/units-by-month`
- **Request Body:** None
- **Response Body:** `List[MonthlyUnitsData]`
- **Status Codes:** 200
- **Auth Required:** No

### GET /api/charts/volume-by-plant
- **Method:** GET
- **Path:** `/api/charts/volume-by-plant`
- **Request Body:** None
- **Response Body:** `List[PlantVolumeData]`
- **Status Codes:** 200
- **Auth Required:** No

## Data Contracts

### Plant
**Python:**
```python
class PlantBase(BaseModel):
    name: str
    location: str

class PlantCreate(PlantBase):
    pass

class Plant(PlantBase):
    id: int
```
**TypeScript:**
```typescript
interface Plant {
    id: number;
    name: string;
    location: string;
}

interface PlantCreate {
    name: string;
    location: string;
}
```

### DistributionCenter
**Python:**
```python
class DistributionCenterBase(BaseModel):
    name: str
    region: str

class DistributionCenterCreate(DistributionCenterBase):
    pass

class DistributionCenter(DistributionCenterBase):
    id: int
```
**TypeScript:**
```typescript
interface DistributionCenter {
    id: number;
    name: string;
    region: string;
}

interface DistributionCenterCreate {
    name: string;
    region: string;
}
```

### Order
**Python:**
```python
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
```
**TypeScript:**
```typescript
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
```

### KPI
**Python:**
```python
class KPI(BaseModel):
    total_units: int
    orders_delivered: int
    fulfillment_rate: float
    avg_delivery_time_days: float
```
**TypeScript:**
```typescript
interface KPI {
    total_units: number;
    orders_delivered: number;
    fulfillment_rate: number;
    avg_delivery_time_days: number;
}
```

### Chart Data
**Python:**
```python
class MonthlyUnitsData(BaseModel):
    month: str
    units: int

class PlantVolumeData(BaseModel):
    plant_name: str
    total_units: int
```
**TypeScript:**
```typescript
interface MonthlyUnitsData {
    month: string;
    units: number;
}

interface PlantVolumeData {
    plant_name: string;
    total_units: number;
}
```

### Paginated Response
**Python:**
```python
class PaginatedResponse(BaseModel):
    items: List[Order]
    total: int
    page: int
    per_page: int
    total_pages: int
```
**TypeScript:**
```typescript
interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    per_page: number;
    total_pages: number;
}
```