import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.requests import Request
from starlette.status import HTTP_422_UNPROCESSABLE_ENTITY
from backend.src.config import settings
from backend.src.api.health import router as health_router
from backend.src.api.plants import router as plants_router
from backend.src.api.distribution_centers import router as dcs_router
from backend.src.api.orders import router as orders_router
from backend.src.api.kpis import router as kpis_router
from backend.src.api.charts import router as charts_router
from backend.src.middleware.error_handler import add_global_exception_handlers

app = FastAPI(
    title="DistroViz Manufacturing Information System",
    version="1.0.0",
    description="Dashboard API for manufacturing distribution visibility."
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(health_router)
app.include_router(plants_router)
app.include_router(dcs_router)
app.include_router(orders_router)
app.include_router(kpis_router)
app.include_router(charts_router)

# Global error handlers
add_global_exception_handlers(app)
