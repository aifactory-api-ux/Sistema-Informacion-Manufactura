from datetime import date
from typing import Optional
from fastapi import HTTPException, status
from backend.src.schemas import OrderCreate

ALLOWED_STATUSES = {"pending", "in_transit", "delivered"}


def validate_order_create(order: OrderCreate) -> None:
    """
    Validates business rules for OrderCreate:
    - status must be one of allowed values
    - delivery_date is required if status == 'delivered', must be a date >= order_date
    - delivery_date must be None if status != 'delivered'
    - units_shipped must be > 0
    - order_date must not be in the future
    """
    # Validate status
    if order.status not in ALLOWED_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid status: {order.status}. Must be one of {sorted(ALLOWED_STATUSES)}."
        )

    # Validate units_shipped
    if order.units_shipped <= 0:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="units_shipped must be greater than 0."
        )

    # Validate order_date
    if order.order_date > date.today():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="order_date cannot be in the future."
        )

    # Validate delivery_date logic
    if order.status == "delivered":
        if order.delivery_date is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="delivery_date is required when status is 'delivered'."
            )
        if order.delivery_date < order.order_date:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="delivery_date cannot be before order_date."
            )
    else:
        if order.delivery_date is not None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="delivery_date must be null unless status is 'delivered'."
            )
