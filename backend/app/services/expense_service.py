"""
Expense service layer.

Encapsulates all database queries and business rules so routers stay thin
and focused on HTTP concerns.
"""

from typing import List, Optional

from sqlalchemy import extract, func, select
from sqlalchemy.orm import Session

from app.models.expense import Expense
from app.schemas.expense import (
    CategorySummaryItem,
    CategorySummaryResponse,
    ExpenseCreate,
    MonthlySummaryResponse,
)


class ExpenseService:
    """CRUD and aggregation operations for expenses."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def create(self, payload: ExpenseCreate) -> Expense:
        """Insert a new expense and return the persisted record."""
        expense = Expense(
            amount=payload.amount,
            category=payload.category,
            note=payload.note,
            expense_date=payload.expense_date,
        )
        self.db.add(expense)
        self.db.commit()
        self.db.refresh(expense)
        return expense

    def get_by_id(self, expense_id: int) -> Optional[Expense]:
        """Fetch a single expense by primary key."""
        return self.db.get(Expense, expense_id)

    def get_all(
        self,
        *,
        category: Optional[str] = None,
    ) -> List[Expense]:
        """
        Return all expenses, newest first.

        Optionally filter by category (exact match, case-sensitive).
        Sort order: expense_date DESC, then created_at DESC.
        """
        stmt = select(Expense)

        if category is not None:
            stmt = stmt.where(Expense.category == category.strip())

        stmt = stmt.order_by(
            Expense.expense_date.desc(),
            Expense.created_at.desc(),
        )

        return list(self.db.scalars(stmt).all())

    def delete_by_id(self, expense_id: int) -> bool:
        """
        Delete a single expense.

        Returns True if a row was deleted, False if the ID was not found.
        """
        expense = self.get_by_id(expense_id)
        if expense is None:
            return False

        self.db.delete(expense)
        self.db.commit()
        return True

    def delete_many(self, expense_ids: List[int]) -> int:
        """
        Delete multiple expenses by ID.

        Returns the number of rows actually removed.
        """
        if not expense_ids:
            return 0

        expenses = self.db.scalars(
            select(Expense).where(Expense.id.in_(expense_ids))
        ).all()

        deleted_count = len(expenses)
        for expense in expenses:
            self.db.delete(expense)

        self.db.commit()
        return deleted_count

    def get_distinct_categories(self) -> List[str]:
        """Return all unique categories, sorted alphabetically."""
        stmt = (
            select(Expense.category)
            .distinct()
            .order_by(Expense.category.asc())
        )
        return list(self.db.scalars(stmt).all())

    def get_monthly_summary(self, year: int, month: int) -> MonthlySummaryResponse:
        """
        Compute total spending for a calendar month.

        Uses expense_date (not created_at) to determine month membership.
        """
        stmt = select(
            func.coalesce(func.sum(Expense.amount), 0.0),
            func.count(Expense.id),
        ).where(
            extract("year", Expense.expense_date) == year,
            extract("month", Expense.expense_date) == month,
        )

        total_amount, expense_count = self.db.execute(stmt).one()

        return MonthlySummaryResponse(
            year=year,
            month=month,
            total_amount=float(total_amount),
            expense_count=int(expense_count),
        )

    def get_category_summary(
        self,
        *,
        year: Optional[int] = None,
        month: Optional[int] = None,
        category: Optional[str] = None,
    ) -> CategorySummaryResponse:
        """
        Group expenses by category and sum amounts.

        Optional filters:
        - year + month: limit to a single calendar month
        - category: return only that category (still grouped, one row)
        """
        stmt = select(
            Expense.category,
            func.coalesce(func.sum(Expense.amount), 0.0).label("total_amount"),
            func.count(Expense.id).label("expense_count"),
        ).group_by(Expense.category)

        if year is not None:
            stmt = stmt.where(extract("year", Expense.expense_date) == year)
        if month is not None:
            stmt = stmt.where(extract("month", Expense.expense_date) == month)
        if category is not None:
            stmt = stmt.where(Expense.category == category.strip())

        stmt = stmt.order_by(func.sum(Expense.amount).desc())

        rows = self.db.execute(stmt).all()

        items = [
            CategorySummaryItem(
                category=row.category,
                total_amount=float(row.total_amount),
                expense_count=int(row.expense_count),
            )
            for row in rows
        ]

        grand_total = sum(item.total_amount for item in items)

        return CategorySummaryResponse(items=items, grand_total=grand_total)
