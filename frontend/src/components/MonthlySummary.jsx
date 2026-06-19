import { formatCurrency } from "../utils/formatCurrency";
import { monthLabel } from "../utils/formatDate";

/**
 * Displays total spending for a selected month.
 */
export default function MonthlySummary({ summary, loading, year, month }) {
  if (loading) {
    return (
      <section className="card card--highlight">
        <p className="empty-state">Loading monthly summary…</p>
      </section>
    );
  }

  if (!summary) {
    return null;
  }

  return (
    <section className="card card--highlight">
      <h2 className="card__title">Monthly Total</h2>
      <p className="summary-period">
        {monthLabel(month)} {year}
      </p>
      <p className="summary-total">{formatCurrency(summary.total_amount)}</p>
      <p className="summary-meta">
        {summary.expense_count} expense{summary.expense_count !== 1 ? "s" : ""}
      </p>
    </section>
  );
}
