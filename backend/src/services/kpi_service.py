from sqlalchemy.orm import Session
from sqlalchemy import func, case, select
from datetime import datetime
from shared.models import Order
from backend.src.schemas import KPI


def calculate_kpis(db: Session) -> KPI:
    # Total units shipped (all orders)
    total_units = db.query(func.coalesce(func.sum(Order.units_shipped), 0)).scalar()

    # Orders delivered (status = 'delivered')
    orders_delivered = db.query(func.count(Order.id)).filter(Order.status == 'delivered').scalar()

    # Total orders
    total_orders = db.query(func.count(Order.id)).scalar()

    # Fulfillment rate: delivered / total orders (0 if no orders)
    fulfillment_rate = float(orders_delivered) / float(total_orders) if total_orders > 0 else 0.0

    # Average delivery time (in days) for delivered orders
    delivered_orders = db.query(Order).filter(Order.status == 'delivered', Order.delivery_date != None)
    delivery_times = []
    for order in delivered_orders:
        if order.delivery_date and order.order_date:
            delta = (order.delivery_date - order.order_date).days
            delivery_times.append(delta)
    if delivery_times:
        avg_delivery_time_days = float(sum(delivery_times)) / len(delivery_times)
    else:
        avg_delivery_time_days = 0.0

    return KPI(
        total_units=total_units,
        orders_delivered=orders_delivered,
        fulfillment_rate=round(fulfillment_rate, 4),
        avg_delivery_time_days=round(avg_delivery_time_days, 2)
    )
