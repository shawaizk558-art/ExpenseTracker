"""
Pydantic schemas for expense API validation and serialization.

Separates API contracts from ORM models so request/response shapes can
evolve independently of the database layer.
"""

from datetime import date, datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ExpenseBase(BaseModel):
    """Shared fields for expense input."""

    amount: float = Field(..., gt=0, description="Expense amount (must be positive)")
    category: str = Field(..., min_length=1, max_length=100, description="Expense category")
    note: Optional[str] = Field(default=None, max_length=1000, description="Optional note")
    expense_date: date = Field(..., description="Date when the expense occurred")

    @field_validator("category")
    @classmethod
    def strip_category(cls, value: str) -> str:
        """Normalize category by trimming whitespace."""
        return value.strip()


class ExpenseCreate(ExpenseBase):
    """Payload for creating a new expense."""


class ExpenseResponse(ExpenseBase):
    """Expense returned to API clients."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class ExpenseDeleteBatch(BaseModel):
    """Payload for deleting multiple expenses at once."""

    ids: List[int] = Field(..., min_length=1, description="List of expense IDs to delete")


class MonthlySummaryResponse(BaseModel):
    """Total spending for a given calendar month."""

    year: int = Field(..., description="Four-digit year")
    month: int = Field(..., ge=1, le=12, description="Month number (1–12)")
    total_amount: float = Field(..., description="Sum of all expenses in the month")
    expense_count: int = Field(..., description="Number of expenses in the month")


class CategorySummaryItem(BaseModel):
    """Spending total for a single category."""

    category: str
    total_amount: float
    expense_count: int


class CategorySummaryResponse(BaseModel):
    """Breakdown of spending grouped by category."""

    items: List[CategorySummaryItem]
    grand_total: float = Field(..., description="Sum across all categories in the result set")
