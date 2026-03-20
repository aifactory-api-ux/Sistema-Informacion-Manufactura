from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from shared.models import DistributionCenter
from backend.src.schemas import DistributionCenterCreate

class DistributionCenterRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self) -> List[DistributionCenter]:
        try:
            return self.db.query(DistributionCenter).order_by(DistributionCenter.id).all()
        except SQLAlchemyError as e:
            raise RuntimeError(f"Database error fetching distribution centers: {e}")

    def get_by_id(self, dc_id: int) -> Optional[DistributionCenter]:
        try:
            return self.db.query(DistributionCenter).filter(DistributionCenter.id == dc_id).first()
        except SQLAlchemyError as e:
            raise RuntimeError(f"Database error fetching distribution center by id: {e}")

    def create(self, dc_in: DistributionCenterCreate) -> DistributionCenter:
        try:
            dc = DistributionCenter(name=dc_in.name, region=dc_in.region)
            self.db.add(dc)
            self.db.commit()
            self.db.refresh(dc)
            return dc
        except SQLAlchemyError as e:
            self.db.rollback()
            raise RuntimeError(f"Database error creating distribution center: {e}")

    def update(self, dc_id: int, dc_in: DistributionCenterCreate) -> Optional[DistributionCenter]:
        try:
            dc = self.db.query(DistributionCenter).filter(DistributionCenter.id == dc_id).first()
            if not dc:
                return None
            dc.name = dc_in.name
            dc.region = dc_in.region
            self.db.commit()
            self.db.refresh(dc)
            return dc
        except SQLAlchemyError as e:
            self.db.rollback()
            raise RuntimeError(f"Database error updating distribution center: {e}")

    def delete(self, dc_id: int) -> bool:
        try:
            dc = self.db.query(DistributionCenter).filter(DistributionCenter.id == dc_id).first()
            if not dc:
                return False
            self.db.delete(dc)
            self.db.commit()
            return True
        except SQLAlchemyError as e:
            self.db.rollback()
            raise RuntimeError(f"Database error deleting distribution center: {e}")
