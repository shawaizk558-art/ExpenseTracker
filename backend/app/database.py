"""
Database engine, session factory, and dependency injection helper.

Uses SQLAlchemy 2.0 declarative style with a SQLite backend.
"""

from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import DATA_DIR, DATABASE_URL


class Base(DeclarativeBase):
    """Base class for all ORM models."""


# SQLite requires check_same_thread=False when used with FastAPI's thread pool.
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False,
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


def init_db() -> None:
    """
    Create the data directory and all database tables if they do not exist.

    Called once at application startup.
    """
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    # Import models so they register with Base.metadata before create_all.
    from app.models import expense  # noqa: F401

    Base.metadata.create_all(bind=engine)


def get_db() -> Generator[Session, None, None]:
    """
    FastAPI dependency that yields a database session per request.

    The session is always closed after the request completes, even on error.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
