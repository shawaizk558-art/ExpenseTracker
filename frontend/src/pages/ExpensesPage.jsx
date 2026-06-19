import { useCallback, useEffect, useState } from "react";
import {
  createExpense,
  deleteExpense,
  deleteExpenses,
  getCategories,
  getExpenses,
} from "../api/expenses";
import CategoryFilter from "../components/CategoryFilter";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";

/**
 * Main expenses view: add form, category filter, list, and bulk delete.
 */
export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const loadExpenses = useCallback(async (category) => {
    setLoading(true);
    setError("");
    try {
      const data = await getExpenses(category || undefined);
      setExpenses(data);
      setSelectedIds((prev) => prev.filter((id) => data.some((e) => e.id === id)));
    } catch (err) {
      setError(err.message ?? "Failed to load expenses.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch {
      // Non-critical; form still has default categories
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadExpenses(categoryFilter);
  }, [categoryFilter, loadExpenses]);

  async function handleCreate(payload) {
    setSubmitting(true);
    try {
      await createExpense(payload);
      await loadExpenses(categoryFilter);
      await loadCategories();
    } finally {
      setSubmitting(false);
    }
  }

  function handleToggle(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleToggleAll() {
    if (selectedIds.length === expenses.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(expenses.map((e) => e.id));
    }
  }

  async function handleDeleteOne(id) {
    if (!window.confirm("Delete this expense?")) return;

    setDeleting(true);
    setError("");
    try {
      await deleteExpense(id);
      await loadExpenses(categoryFilter);
      await loadCategories();
    } catch (err) {
      setError(err.message ?? "Failed to delete expense.");
    } finally {
      setDeleting(false);
    }
  }

  async function handleDeleteSelected() {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected expense(s)?`)) return;

    setDeleting(true);
    setError("");
    try {
      await deleteExpenses(selectedIds);
      setSelectedIds([]);
      await loadExpenses(categoryFilter);
      await loadCategories();
    } catch (err) {
      setError(err.message ?? "Failed to delete expenses.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="page">
      <ExpenseForm
        onSubmit={handleCreate}
        loading={submitting}
        categories={categories}
      />

      <section className="card card--toolbar">
        <div className="toolbar">
          <CategoryFilter
            value={categoryFilter}
            categories={categories}
            onChange={setCategoryFilter}
          />
          <button
            type="button"
            className="btn btn--danger"
            disabled={selectedIds.length === 0 || deleting}
            onClick={handleDeleteSelected}
          >
            {deleting ? "Deleting…" : `Delete Selected (${selectedIds.length})`}
          </button>
        </div>
      </section>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      <ExpenseList
        expenses={expenses}
        selectedIds={selectedIds}
        onToggle={handleToggle}
        onToggleAll={handleToggleAll}
        onDeleteOne={handleDeleteOne}
        loading={loading}
      />
    </div>
  );
}
