#!/usr/bin/env python3
"""
Seed the database with initial data for development/testing.
This script is idempotent: it will not duplicate data if run multiple times.

Usage:
    python scripts/seed_db.py
"""
import sys
import os
from datetime import datetime, date
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

# Ensure backend/src is in sys.path for imports
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'src')))

from database import engine, SessionLocal, Base  # noqa: E402
from shared.models import Plant, DistributionCenter, Order  # noqa: E402

PLANTS_SEED = [
    {"name": "Planta Norte", "location": "Monterrey"},
    {"name": "Planta Sur", "location": "Ciudad de México"},
    {"name": "Planta Este", "location": "Guadalajara"},
]
DCS_SEED = [
    {"name": "CD Centro", "region": "Centro"},
    {"name": "CD Norte", "region": "Norte"},
    {"name": "CD Occidente", "region": "Occidente"},
]
ORDERS_SEED = [
    # Will fill plant_id and distribution_center_id after inserting plants/dcs
    {
        "plant_idx": 0,
        "dc_idx": 0,
        "units_shipped": 100,
        "order_date": date(2024, 5, 1),
        "status": "delivered",
        "delivery_date": date(2024, 5, 3),
    },
    {
        "plant_idx": 1,
        "dc_idx": 1,
        "units_shipped": 150,
        "order_date": date(2024, 5, 2),
        "status": "in_transit",
        "delivery_date": None,
    },
    {
        "plant_idx": 2,
        "dc_idx": 2,
        "units_shipped": 200,
        "order_date": date(2024, 5, 3),
        "status": "pending",
        "delivery_date": None,
    },
    {
        "plant_idx": 0,
        "dc_idx": 1,
        "units_shipped": 120,
        "order_date": date(2024, 4, 28),
        "status": "delivered",
        "delivery_date": date(2024, 4, 30),
    },
    {
        "plant_idx": 1,
        "dc_idx": 2,
        "units_shipped": 80,
        "order_date": date(2024, 4, 29),
        "status": "delivered",
        "delivery_date": date(2024, 5, 1),
    },
]

def table_has_data(session: Session, model) -> bool:
    return session.query(model).first() is not None

def seed_plants(session: Session):
    if table_has_data(session, Plant):
        print("[seed_db] Plants already seeded.")
        return
    now = datetime.utcnow()
    for plant in PLANTS_SEED:
        p = Plant(name=plant["name"], location=plant["location"], created_at=now)
        session.add(p)
    session.commit()
    print(f"[seed_db] Seeded {len(PLANTS_SEED)} plants.")

def seed_distribution_centers(session: Session):
    if table_has_data(session, DistributionCenter):
        print("[seed_db] Distribution centers already seeded.")
        return
    now = datetime.utcnow()
    for dc in DCS_SEED:
        d = DistributionCenter(name=dc["name"], region=dc["region"], created_at=now)
        session.add(d)
    session.commit()
    print(f"[seed_db] Seeded {len(DCS_SEED)} distribution centers.")

def seed_orders(session: Session):
    if table_has_data(session, Order):
        print("[seed_db] Orders already seeded.")
        return
    plants = session.query(Plant).order_by(Plant.id).all()
    dcs = session.query(DistributionCenter).order_by(DistributionCenter.id).all()
    if len(plants) < 3 or len(dcs) < 3:
        print("[seed_db] Not enough plants or distribution centers to seed orders.")
        return
    now = datetime.utcnow()
    for order in ORDERS_SEED:
        plant_id = plants[order["plant_idx"].__int__()].id
        dc_id = dcs[order["dc_idx"].__int__()].id
        o = Order(
            plant_id=plant_id,
            distribution_center_id=dc_id,
            units_shipped=order["units_shipped"],
            order_date=order["order_date"],
            status=order["status"],
            delivery_date=order["delivery_date"],
            created_at=now
        )
        session.add(o)
    session.commit()
    print(f"[seed_db] Seeded {len(ORDERS_SEED)} orders.")

def main():
    print("[seed_db] Starting database seed...")
    try:
        # Create tables if not exist (Alembic is preferred, but for dev safety)
        Base.metadata.create_all(bind=engine)
        session = SessionLocal()
        seed_plants(session)
        seed_distribution_centers(session)
        seed_orders(session)
        session.close()
        print("[seed_db] Database seed complete.")
    except SQLAlchemyError as e:
        print(f"[seed_db] SQLAlchemy error: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"[seed_db] Unexpected error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
