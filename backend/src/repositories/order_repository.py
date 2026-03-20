from typing import List, Optional, Tuple
from sqlalchemy.orm import Session, joinedload
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy import func, desc
from shared.models import Order, Plant, DistributionCenter
from backend.src.schemas import OrderCreate

class OrderRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, page: int = 1, per_page: int = 10, status: Optional[str] = None) -> Tuple[List[Order], int]:
        try:
            query = self.db.query(Order).options(
                joinedload(Order.plant),
                joinedload(Order.distribution_center)
            )
            if status:
                query = query.filter(Order.status == status)
            total = query.count()
            items = (
                query
                .order_by(desc(Order.order_date), desc(Order.id))
                .offset((page - 1) * per_page)
                .limit(per_page)
                .all()
            )
            return items, total
        except SQLAlchemyError as e:
            raise RuntimeError(f"Database error fetching orders: {e}")

    def get_by_id(self, order_id: int) -> Optional[Order]:
        try:
            return (
                self.db.query(Order)
                .options(joinedload(Order.plant), joinedload(Order.distribution_center))
                .filter(Order.id == order_id)
                .first()
            )
        except SQLAlchemyError as e:
            raise RuntimeError(f"Database error fetching order by id: {e}")

    def create(self, order_in: OrderCreate) -> Order:
        try:
            order = Order(
                plant_id=order_in.plant_id,
                distribution_center_id=order_in.distribution_center_id,
                units_shipped=order_in.units_shipped,
                order_date=order_in.order_date,
                status=order_in.status,
                delivery_date=order_in.delivery_date
            )
            self.db.add(order)
            self.db.commit()
            self.db.refresh(order)
            # Eager load relationships for API response
            self.db.refresh(order)
            return (
                self.db.query(Order)
                .options(joinedload(Order.plant), joinedload(Order.distribution_center))
                .filter(Order.id == order.id)
                .first()
            )
        except SQLAlchemyError as e:
            self.db.rollback()
            raise RuntimeError(f"Database error creating order: {e}")

    def update(self, order_id: int, order_in: OrderCreate) -> Optional[Order]:
        try:
            order = self.db.query(Order).filter(Order.id == order_id).first()
            if not order:
                return None
            order.plant_id = order_in.plant_id
            order.distribution_center_id = order_in.distribution_center_id
            order.units_shipped = order_in.units_shipped
            order.order_date = order_in.order_date
            order.status = order_in.status
            order.delivery_date = order_in.delivery_date
            self.db.commit()
            self.db.refresh(order)
            return (
                self.db.query(Order)
                .options(joinedload(Order.plant), joinedload(Order.distribution_center))
                .filter(Order.id == order.id)
                .first()
            )
        except SQLAlchemyError as e:
            self.db.rollback()
            raise RuntimeError(f"Database error updating order: {e}")

    def delete(self, order_id: int) -> bool:
        try:
            order = self.db.query(Order).filter(Order.id == order_id).first()
            if not order:
                return False
            self.db.delete(order)
            self.db.commit()
            return True
        except SQLAlchemyError as e:
            self.db.rollback()
            raise RuntimeError(f"Database error deleting order: {e}")
