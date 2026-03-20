from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from shared.models import Plant
from backend.src.schemas import PlantCreate

class PlantRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self) -> List[Plant]:
        try:
            return self.db.query(Plant).order_by(Plant.id).all()
        except SQLAlchemyError as e:
            raise RuntimeError(f"Database error fetching plants: {e}")

    def get_by_id(self, plant_id: int) -> Optional[Plant]:
        try:
            return self.db.query(Plant).filter(Plant.id == plant_id).first()
        except SQLAlchemyError as e:
            raise RuntimeError(f"Database error fetching plant by id: {e}")

    def create(self, plant_in: PlantCreate) -> Plant:
        try:
            plant = Plant(name=plant_in.name, location=plant_in.location)
            self.db.add(plant)
            self.db.commit()
            self.db.refresh(plant)
            return plant
        except SQLAlchemyError as e:
            self.db.rollback()
            raise RuntimeError(f"Database error creating plant: {e}")

    def update(self, plant_id: int, plant_in: PlantCreate) -> Optional[Plant]:
        try:
            plant = self.db.query(Plant).filter(Plant.id == plant_id).first()
            if not plant:
                return None
            plant.name = plant_in.name
            plant.location = plant_in.location
            self.db.commit()
            self.db.refresh(plant)
            return plant
        except SQLAlchemyError as e:
            self.db.rollback()
            raise RuntimeError(f"Database error updating plant: {e}")

    def delete(self, plant_id: int) -> bool:
        try:
            plant = self.db.query(Plant).filter(Plant.id == plant_id).first()
            if not plant:
                return False
            self.db.delete(plant)
            self.db.commit()
            return True
        except SQLAlchemyError as e:
            self.db.rollback()
            raise RuntimeError(f"Database error deleting plant: {e}")
