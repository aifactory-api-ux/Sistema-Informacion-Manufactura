from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from backend.src.database import SessionLocal
from backend.src.schemas import DistributionCenter
from backend.src.repositories.distribution_center_repository import get_all_distribution_centers

router = APIRouter(prefix="/api/distribution-centers", tags=["distribution_centers"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("", response_model=List[DistributionCenter], status_code=status.HTTP_200_OK)
def list_distribution_centers(db: Session = Depends(get_db)):
    try:
        dcs = get_all_distribution_centers(db)
        return dcs
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching distribution centers: {str(e)}")
