"""
Expense API routes.

All endpoints are mounted under `/api/expenses` (see main.py).
"""

from typing import Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.expense import (
    CategorySummaryResponse,
    ExpenseCreate,
    ExpenseDeleteBatch,
    ExpenseResponse,
    MonthlySummaryResponse,
)
from app.services.expense_service import ExpenseService

router = APIRouter(prefix="/expenses", tags=["Expenses"])


def get_expense_service(db: Session = Depends(get_db)) -> ExpenseService:
    """Provide an ExpenseService bound to the current request session."""
    return ExpenseService(db)


@router.post(
    "",
    response_model=ExpenseResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create expense",
    description="Add a new expense with amount, category, note, and date.",
)
def create_expense(
    payload: ExpenseCreate,
    service: ExpenseService = Depends(get_expense_service),
) -> ExpenseResponse:
    expense = service.create(payload)
    return ExpenseResponse.model_validate(expense)


@router.get(
    "",
    response_model=List[ExpenseResponse],
    summary="Get all expenses",
    description=(
        "List all expenses sorted newest first (by expense_date, then created_at). "
        "Pass `category` to filter by a specific category."
    ),
)
def list_expenses(
    category: Optional[str] = Query(
        default=None,
        description="Filter results to this category (exact match)",
    ),
    service: ExpenseService = Depends(get_expense_service),
) -> List[ExpenseResponse]:
    expenses = service.get_all(category=category)
    return [ExpenseResponse.model_validate(e) for e in expenses]


@router.get(
    "/categories",
    response_model=List[str],
    summary="List categories",
    description="Return all distinct expense categories for filter dropdowns.",
)
def list_categories(
    service: ExpenseService = Depends(get_expense_service),
) -> List[str]:
    return service.get_distinct_categories()


@router.get(
    "/summary/monthly",
    response_model=MonthlySummaryResponse,
    summary="Monthly expense summary",
    description="Total spending and count for a given year and month.",
)
def monthly_summary(
    year: int = Query(..., ge=2000, le=2100, description="Four-digit year"),
    month: int = Query(..., ge=1, le=12, description="Month (1–12)"),
    service: ExpenseService = Depends(get_expense_service),
) -> MonthlySummaryResponse:
    return service.get_monthly_summary(year=year, month=month)


@router.get(
    "/summary/by-category",
    response_model=CategorySummaryResponse,
    summary="Category-wise expense summary",
    description=(
        "Group expenses by category with totals. "
        "Optionally restrict to a year/month and/or a single category."
    ),
)
def category_summary(
    year: Optional[int] = Query(default=None, ge=2000, le=2100),
    month: Optional[int] = Query(default=None, ge=1, le=12),
    category: Optional[str] = Query(
        default=None,
        description="If set, return summary for this category only",
    ),
    service: ExpenseService = Depends(get_expense_service),
) -> CategorySummaryResponse:
    if month is not None and year is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="`year` is required when `month` is provided.",
        )

    return service.get_category_summary(year=year, month=month, category=category)


@router.get(
    "/{expense_id}",
    response_model=ExpenseResponse,
    summary="Get expense by ID",
)
def get_expense(
    expense_id: int,
    service: ExpenseService = Depends(get_expense_service),
) -> ExpenseResponse:
    expense = service.get_by_id(expense_id)
    if expense is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Expense with id {expense_id} not found.",
        )
    return ExpenseResponse.model_validate(expense)


@router.delete(
    "/{expense_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete expense",
    description="Permanently remove a single expense by ID.",
)
def delete_expense(
    expense_id: int,
    service: ExpenseService = Depends(get_expense_service),
) -> None:
    deleted = service.delete_by_id(expense_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Expense with id {expense_id} not found.",
        )


@router.delete(
    "",
    summary="Delete multiple expenses",
    description="Permanently remove several expenses by ID in one request.",
)
def delete_expenses_batch(
    payload: ExpenseDeleteBatch,
    service: ExpenseService = Depends(get_expense_service),
) -> Dict[str, int]:
    deleted_count = service.delete_many(payload.ids)
    return {"deleted_count": deleted_count}
