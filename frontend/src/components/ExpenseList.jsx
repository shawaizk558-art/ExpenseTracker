import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";

/**
 * Table of expenses with multi-select checkboxes and delete actions.
 */
export default function ExpenseList({
  expenses,
  selectedIds,
  onToggle,
  onToggleAll,
  onDeleteOne,
  loading,
}) {
  const allSelected =
    expenses.length > 0 && selectedIds.length === expenses.length;

  if (loading && expenses.length === 0) {
    return (
      <section className="card">
        <p className="empty-state">Loading expenses…</p>
      </section>
    );
  }

  if (expenses.length === 0) {
    return (
      <section className="card">
        <h2 className="card__title">Expenses</h2>
        <p className="empty-state">No expenses yet. Add your first expense above.</p>
      </section>
    );
  }

  return (
    <section className="card">
      <h2 className="card__title">Expenses</h2>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th className="table__check">
                <input
                  type="checkbox"
                  aria-label="Select all expenses"
                  checked={allSelected}
                  onChange={onToggleAll}
                />
              </th>
              <th>Date</th>
              <th>Category</th>
              <th>Note</th>
              <th className="table__amount">Amount</th>
              <th className="table__actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense) => (
              <tr key={expense.id} className={selectedIds.includes(expense.id) ? "table__row--selected" : ""}>
                <td className="table__check">
                  <input
                    type="checkbox"
                    aria-label={`Select expense ${expense.id}`}
                    checked={selectedIds.includes(expense.id)}
                    onChange={() => onToggle(expense.id)}
                  />
                </td>
                <td>{formatDate(expense.expense_date)}</td>
                <td>
                  <span className="badge">{expense.category}</span>
                </td>
                <td className="table__note">{expense.note || "—"}</td>
                <td className="table__amount">{formatCurrency(expense.amount)}</td>
                <td className="table__actions">
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    onClick={() => onDeleteOne(expense.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
