from sqlalchemy.orm import Session
from sqlalchemy import func, extract, select
from datetime import datetime, timedelta
from shared.models import Order, Plant
from backend.src.schemas import MonthlyUnitsData, PlantVolumeData


def get_units_by_month(db: Session, months: int = 6) -> list[MonthlyUnitsData]:
    # Get the last 'months' months including current
    now = datetime.utcnow()
    # List of (year, month) tuples, most recent first
    month_years = []
    for i in range(months - 1, -1, -1):
        dt = (now.replace(day=1) - timedelta(days=1)).replace(day=1) if i > 0 else now.replace(day=1)
        dt = now.replace(day=1) - timedelta(days=now.day - 1) - timedelta(days=30 * i)
        year = dt.year
        month = dt.month
        month_years.append((year, month))
    # Actually, let's generate the last N months in order (oldest to newest)
    month_years = []
    for i in range(months - 1, -1, -1):
        dt = (now.replace(day=1) - timedelta(days=0)) - timedelta(days=30 * i)
        year = dt.year
        month = dt.month
        month_years.append((year, month))
    # Query units shipped per month
    results = (
        db.query(
            extract('year', Order.order_date).label('year'),
            extract('month', Order.order_date).label('month'),
            func.coalesce(func.sum(Order.units_shipped), 0).label('units')
        )
        .group_by('year', 'month')
        .order_by('year', 'month')
        .all()
    )
    # Map (year, month) -> units
    units_map = { (int(r.year), int(r.month)): int(r.units) for r in results }
    # Format month as 'YYYY-MM'
    data = []
    for year, month in month_years:
        key = (year, month)
        units = units_map.get(key, 0)
        month_str = f"{year}-{month:02d}"
        data.append(MonthlyUnitsData(month=month_str, units=units))
    return data

def get_volume_by_plant(db: Session) -> list[PlantVolumeData]:
    # Query total units shipped per plant (all time)
    results = (
        db.query(
            Plant.name.label('plant_name'),
            func.coalesce(func.sum(Order.units_shipped), 0).label('total_units')
        )
        .join(Order, Order.plant_id == Plant.id)
        .group_by(Plant.id)
        .order_by(Plant.name)
        .all()
    )
    # If a plant has no orders, it won't appear. Add zeroes for missing plants.
    all_plants = db.query(Plant).all()
    plant_map = { r.plant_name: int(r.total_units) for r in results }
    data = []
    for plant in all_plants:
        total_units = plant_map.get(plant.name, 0)
        data.append(PlantVolumeData(plant_name=plant.name, total_units=total_units))
    return data
