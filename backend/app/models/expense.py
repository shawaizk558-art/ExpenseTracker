"""
Expense ORM model.

Maps to the `expenses` table in SQLite. Each row represents a single
user-recorded expense with amount, category, optional note, and date.
"""

from datetime import date, datetime
from typing import Optional

from sqlalchemy import Date, DateTime, Float, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Expense(Base):
    """Persistent expense record."""

    __tablename__ = "expenses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)

    # Monetary value; stored as float for SQLite simplicity.
    amount: Mapped[float] = mapped_column(Float, nullable=False)

    # Free-form category label (e.g. Food, Transport, Bills).
    category: Mapped[str] = mapped_column(String(100), nullable=False, index=True)

    # Optional user note or description.
    note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Calendar date when the expense occurred (user-selected).
    expense_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)

    # Server timestamp when the record was created (used for newest-first sorting).
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    def __repr__(self) -> str:
        return (
            f"<Expense id={self.id} amount={self.amount} "
            f"category={self.category!r} expense_date={self.expense_date}>"
        )
