from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from shared.models import Plant, DistributionCenter
from datetime import datetime

PLANT_SEED_DATA = [
    {"name": "Planta Norte", "location": "Monterrey"},
    {"name": "Planta Sur", "location": "Ciudad de México"},
    {"name": "Planta Este", "location": "Guadalajara"},
]

DC_SEED_DATA = [
    {"name": "CD Centro", "region": "Centro"},
    {"name": "CD Norte", "region": "Norte"},
    {"name": "CD Occidente", "region": "Occidente"},
]

def seed_plants(db: Session) -> None:
    try:
        existing = db.query(Plant).count()
        if existing == 0:
            now = datetime.utcnow()
            for plant in PLANT_SEED_DATA:
                db.add(Plant(name=plant["name"], location=plant["location"], created_at=now))
            db.commit()
    except SQLAlchemyError as e:
        db.rollback()
        raise RuntimeError(f"Database error seeding plants: {e}")

def seed_distribution_centers(db: Session) -> None:
    try:
        existing = db.query(DistributionCenter).count()
        if existing == 0:
            now = datetime.utcnow()
            for dc in DC_SEED_DATA:
                db.add(DistributionCenter(name=dc["name"], region=dc["region"], created_at=now))
            db.commit()
    except SQLAlchemyError as e:
        db.rollback()
        raise RuntimeError(f"Database error seeding distribution centers: {e}")

def seed_all(db: Session) -> None:
    seed_plants(db)
    seed_distribution_centers(db)
