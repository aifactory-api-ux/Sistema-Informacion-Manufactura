import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, scoped_session, declarative_base
from sqlalchemy.exc import SQLAlchemyError

# Environment variable for DB path
DB_PATH = os.getenv('DISTROVIZ_DB_PATH', 'distroviz.db')
if not DB_PATH:
    raise RuntimeError('DISTROVIZ_DB_PATH environment variable is required')

DATABASE_URL = f'sqlite:///{DB_PATH}'

# Engine
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    pool_pre_ping=True,
    future=True
)

# Session factory
SessionLocal = scoped_session(sessionmaker(autocommit=False, autoflush=False, bind=engine))

# Declarative base
Base = declarative_base()
