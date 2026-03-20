from datetime import date, datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict
from sqlalchemy import (
    Column, Integer, String, Date, DateTime, ForeignKey
)
from sqlalchemy.orm import declarative_base, relationship

# SQLAlchemy Base
Base = declarative_base()

# --- SQLAlchemy Models ---

class Plant(Base):
    __tablename__ = 'plants'
    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(128), nullable=False)
    location = Column(String(128), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    # Relationship: orders
    orders = relationship('Order', back_populates='plant')

class DistributionCenter(Base):
    __tablename__ = 'distribution_centers'
    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(128), nullable=False)
    region = Column(String(128), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    # Relationship: orders
    orders = relationship('Order', back_populates='distribution_center')

class Order(Base):
    __tablename__ = 'orders'
    id = Column(Integer, primary_key=True, autoincrement=True)
    plant_id = Column(Integer, ForeignKey('plants.id'), nullable=False)
    distribution_center_id = Column(Integer, ForeignKey('distribution_centers.id'), nullable=False)
    units_shipped = Column(Integer, nullable=False)
    order_date = Column(Date, nullable=False)
    status = Column(String(32), nullable=False)  # 'pending', 'in_transit', 'delivered'
    delivery_date = Column(Date, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    plant = relationship('Plant', back_populates='orders')
    distribution_center = relationship('DistributionCenter', back_populates='orders')

# --- Pydantic Schemas ---

# Plant schemas
class PlantBase(BaseModel):
    name: str
    location: str

class PlantCreate(PlantBase):
    pass

class PlantSchema(PlantBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

# DistributionCenter schemas
class DistributionCenterBase(BaseModel):
    name: str
    region: str

class DistributionCenterCreate(DistributionCenterBase):
    pass

class DistributionCenterSchema(DistributionCenterBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

# Order schemas
class OrderBase(BaseModel):
    plant_id: int
    distribution_center_id: int
    units_shipped: int
    order_date: date
    status: str  # 'pending', 'in_transit', 'delivered'
    delivery_date: Optional[date] = None

class OrderCreate(OrderBase):
    pass

class OrderSchema(OrderBase):
    id: int
    plant: PlantSchema
    distribution_center: DistributionCenterSchema
    model_config = ConfigDict(from_attributes=True)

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
    items: List[OrderSchema]
    total: int
    page: int
    per_page: int
    total_pages: int
