from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import Optional
from backend.src.database import SessionLocal
from backend.src.schemas import Order, OrderCreate, PaginatedResponse
from backend.src.repositories.order_repository import (
    get_orders_paginated,
    count_orders,
    create_order,
)
from backend.src.repositories.plant_repository import get_plant_by_id
from backend.src.repositories.distribution_center_repository import get_distribution_center_by_id
from datetime import date

router = APIRouter(prefix="/api/orders", tags=["orders"])

VALID_STATUSES = {"pending", "in_transit", "delivered"}


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("", response_model=PaginatedResponse, status_code=status.HTTP_200_OK)
def list_orders(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    status_: Optional[str] = Query(None, alias="status"),
    db: Session = Depends(get_db),
):
    try:
        if status_ is not None and status_ not in VALID_STATUSES:
            raise HTTPException(status_code=400, detail=f"Invalid status filter: {status_}")
        total = count_orders(db, status_)
        total_pages = (total + per_page - 1) // per_page if total > 0 else 1
        if page > total_pages and total > 0:
            raise HTTPException(status_code=404, detail="Page out of range")
        orders = get_orders_paginated(db, page=page, per_page=per_page, status_filter=status_)
        return PaginatedResponse(
            items=orders,
            total=total,
            page=page,
            per_page=per_page,
            total_pages=total_pages
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching orders: {str(e)}")

@router.post("", response_model=Order, status_code=status.HTTP_201_CREATED)
def create_order_endpoint(order_in: OrderCreate, db: Session = Depends(get_db)):
    # Validate plant_id
    plant = get_plant_by_id(db, order_in.plant_id)
    if not plant:
        raise HTTPException(status_code=400, detail=f"Plant with id {order_in.plant_id} does not exist")
    # Validate distribution_center_id
    dc = get_distribution_center_by_id(db, order_in.distribution_center_id)
    if not dc:
        raise HTTPException(status_code=400, detail=f"Distribution center with id {order_in.distribution_center_id} does not exist")
    # Validate status
    if order_in.status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status: {order_in.status}")
    # Validate units_shipped
    if order_in.units_shipped <= 0:
        raise HTTPException(status_code=400, detail="units_shipped must be positive")
    # Validate order_date
    if not isinstance(order_in.order_date, date):
        raise HTTPException(status_code=400, detail="order_date must be a valid date")
    # delivery_date required if status == delivered
    if order_in.status == "delivered":
        if order_in.delivery_date is None:
            raise HTTPException(status_code=400, detail="delivery_date is required when status is 'delivered'")
        if order_in.delivery_date < order_in.order_date:
            raise HTTPException(status_code=400, detail="delivery_date cannot be before order_date")
    else:
        # delivery_date must be None if not delivered
        if order_in.delivery_date is not None:
            raise HTTPException(status_code=400, detail="delivery_date must be null unless status is 'delivered'")
    try:
        order = create_order(db, order_in)
        return order
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating order: {str(e)}")
