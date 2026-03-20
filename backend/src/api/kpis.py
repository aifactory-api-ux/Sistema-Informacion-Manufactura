from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.src.database import SessionLocal
from backend.src.schemas import KPI
from backend.src.services.kpi_service import get_kpis

router = APIRouter(prefix="/api/kpis", tags=["kpis"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("", response_model=KPI, status_code=status.HTTP_200_OK)
def get_kpi_endpoint(db: Session = Depends(get_db)):
    try:
        kpi = get_kpis(db)
        return kpi
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calculating KPIs: {str(e)}")
