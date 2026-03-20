from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from backend.src.database import SessionLocal
from backend.src.schemas import Plant
from backend.src.repositories.plant_repository import get_all_plants

router = APIRouter(prefix="/api/plants", tags=["plants"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("", response_model=List[Plant], status_code=status.HTTP_200_OK)
def list_plants(db: Session = Depends(get_db)):
    try:
        plants = get_all_plants(db)
        return plants
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching plants: {str(e)}")
