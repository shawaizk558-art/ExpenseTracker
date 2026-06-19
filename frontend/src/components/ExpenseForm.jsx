import { useState } from "react";
import { mergeCategories, PREDEFINED_CATEGORIES } from "../constants/categories";
import { todayISO } from "../utils/formatDate";

const EMPTY_FORM = {
  amount: "",
  category: PREDEFINED_CATEGORIES[0],
  note: "",
  expense_date: todayISO(),
};

/**
 * Form to add a new expense. Calls onSubmit with validated payload.
 */
export default function ExpenseForm({ onSubmit, loading, categories = [] }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  const categoryOptions = mergeCategories(categories);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const amount = parseFloat(form.amount);
    if (!form.amount || Number.isNaN(amount) || amount <= 0) {
      setError("Enter a valid amount greater than zero.");
      return;
    }
    if (!form.category.trim()) {
      setError("Category is required.");
      return;
    }
    if (!form.expense_date) {
      setError("Date is required.");
      return;
    }

    try {
      await onSubmit({
        amount,
        category: form.category.trim(),
        note: form.note.trim() || null,
        expense_date: form.expense_date,
      });
      setForm({ ...EMPTY_FORM, expense_date: todayISO() });
      setError("");
    } catch (err) {
      setError(err.message ?? "Failed to add expense.");
    }
  }

  return (
    <section className="card">
      <h2 className="card__title">Add Expense</h2>
      <form className="form" onSubmit={handleSubmit}>
        <div className="form__row">
          <label className="form__field">
            <span className="form__label">Amount</span>
            <input
              type="number"
              name="amount"
              className="form__input"
              placeholder="0.00"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </label>
          <label className="form__field">
            <span className="form__label">Category</span>
            <select
              name="category"
              className="form__input form__select"
              value={form.category}
              onChange={handleChange}
              disabled={loading}
              required
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="form__row">
          <label className="form__field form__field--grow">
            <span className="form__label">Note</span>
            <input
              type="text"
              name="note"
              className="form__input"
              placeholder="Optional description"
              value={form.note}
              onChange={handleChange}
              disabled={loading}
            />
          </label>
          <label className="form__field">
            <span className="form__label">Date</span>
            <input
              type="date"
              name="expense_date"
              className="form__input"
              value={form.expense_date}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </label>
        </div>
        {error && <p className="form__error" role="alert">{error}</p>}
        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? "Adding…" : "Add Expense"}
        </button>
      </form>
    </section>
  );
}
