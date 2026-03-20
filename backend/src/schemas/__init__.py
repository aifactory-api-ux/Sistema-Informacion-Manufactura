from datetime import date
from typing import List, Optional
from pydantic import BaseModel, ConfigDict

# --- Plant Schemas ---
class PlantBase(BaseModel):
    name: str
    location: str

class PlantCreate(PlantBase):
    pass

class Plant(PlantBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

# --- DistributionCenter Schemas ---
class DistributionCenterBase(BaseModel):
    name: str
    region: str

class DistributionCenterCreate(DistributionCenterBase):
    pass

class DistributionCenter(DistributionCenterBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

# --- Order Schemas ---
class OrderBase(BaseModel):
    plant_id: int
    distribution_center_id: int
    units_shipped: int
    order_date: date
    status: str  # 'pending', 'in_transit', 'delivered'
    delivery_date: Optional[date] = None

class OrderCreate(OrderBase):
    pass

class Order(OrderBase):
    id: int
    plant: Plant
    distribution_center: DistributionCenter
    model_config = ConfigDict(from_attributes=True)

# --- KPI Schema ---
class KPI(BaseModel):
    total_units: int
    orders_delivered: int
    fulfillment_rate: float
    avg_delivery_time_days: float

# --- Chart Data Schemas ---
class MonthlyUnitsData(BaseModel):
    month: str
    units: int

class PlantVolumeData(BaseModel):
    plant_name: str
    total_units: int

# --- Pagination Schema ---
class PaginatedResponse(BaseModel):
    items: List[Order]
    total: int
    page: int
    per_page: int
    total_pages: int
