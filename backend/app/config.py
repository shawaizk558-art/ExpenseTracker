"""
Application configuration.

Centralizes paths and settings so they can be overridden via environment
variables in production without changing code.
"""

import os
from pathlib import Path
from typing import List

# Root of the backend package (backend/)
BACKEND_ROOT = Path(__file__).resolve().parent.parent

# SQLite database file location
DATA_DIR = BACKEND_ROOT / "data"
DATABASE_PATH = DATA_DIR / "expenses.db"

# SQLAlchemy connection URL
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    f"sqlite:///{DATABASE_PATH}",
)

# API metadata
API_TITLE = "Expense Tracker API"
API_VERSION = "1.0.0"
API_DESCRIPTION = (
    "REST API for tracking personal expenses with category filters "
    "and monthly/category summaries."
)

# CORS origins allowed to call this API (comma-separated in env)
CORS_ORIGINS: List[str] = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
