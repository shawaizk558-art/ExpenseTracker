import { formatCurrency } from "../utils/formatCurrency";

/**
 * Breakdown of spending grouped by category.
 */
export default function CategorySummary({ summary, loading }) {
  if (loading) {
    return (
      <section className="card">
        <p className="empty-state">Loading category summary…</p>
      </section>
    );
  }

  if (!summary) {
    return null;
  }

  const { items, grand_total } = summary;

  return (
    <section className="card">
      <div className="card__header-row">
        <h2 className="card__title">By Category</h2>
        <span className="summary-grand-total">
          Total: {formatCurrency(grand_total)}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="empty-state">No expenses for the selected filters.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Category</th>
                <th className="table__amount">Count</th>
                <th className="table__amount">Total</th>
                <th className="table__amount">Share</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const share =
                  grand_total > 0
                    ? ((item.total_amount / grand_total) * 100).toFixed(1)
                    : "0.0";
                return (
                  <tr key={item.category}>
                    <td>
                      <span className="badge">{item.category}</span>
                    </td>
                    <td className="table__amount">{item.expense_count}</td>
                    <td className="table__amount">{formatCurrency(item.total_amount)}</td>
                    <td className="table__amount">{share}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
