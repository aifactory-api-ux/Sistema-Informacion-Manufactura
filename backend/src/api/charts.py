from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.src.database import SessionLocal
from backend.src.schemas import MonthlyUnitsData, PlantVolumeData
from backend.src.services.chart_service import get_units_by_month, get_volume_by_plant

router = APIRouter(prefix="/api/charts", tags=["charts"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/units-by-month", response_model=list[MonthlyUnitsData], status_code=status.HTTP_200_OK)
def units_by_month_endpoint(db: Session = Depends(get_db)):
    try:
        data = get_units_by_month(db)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching units by month: {str(e)}")

@router.get("/volume-by-plant", response_model=list[PlantVolumeData], status_code=status.HTTP_200_OK)
def volume_by_plant_endpoint(db: Session = Depends(get_db)):
    try:
        data = get_volume_by_plant(db)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching volume by plant: {str(e)}")
