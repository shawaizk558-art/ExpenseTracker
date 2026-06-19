import { useCallback, useEffect, useState } from "react";
import {
  getCategories,
  getCategorySummary,
  getMonthlySummary,
} from "../api/expenses";
import CategoryFilter from "../components/CategoryFilter";
import CategorySummary from "../components/CategorySummary";
import MonthlySummary from "../components/MonthlySummary";
import { currentYearMonth, monthLabel } from "../utils/formatDate";

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

/**
 * Summary view: monthly total and per-category breakdown with filters.
 */
export default function SummaryPage() {
  const { year: defaultYear, month: defaultMonth } = currentYearMonth();

  const [year, setYear] = useState(defaultYear);
  const [month, setMonth] = useState(defaultMonth);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [categories, setCategories] = useState([]);

  const [monthlySummary, setMonthlySummary] = useState(null);
  const [categorySummary, setCategorySummary] = useState(null);
  const [loadingMonthly, setLoadingMonthly] = useState(true);
  const [loadingCategory, setLoadingCategory] = useState(true);
  const [error, setError] = useState("");

  const loadCategories = useCallback(async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch {
      // ignore
    }
  }, []);

  const loadSummaries = useCallback(async () => {
    setError("");
    setLoadingMonthly(true);
    setLoadingCategory(true);

    try {
      const [monthly, byCategory] = await Promise.all([
        getMonthlySummary(year, month),
        getCategorySummary({
          year,
          month,
          category: categoryFilter || undefined,
        }),
      ]);
      setMonthlySummary(monthly);
      setCategorySummary(byCategory);
    } catch (err) {
      setError(err.message ?? "Failed to load summary.");
      setMonthlySummary(null);
      setCategorySummary(null);
    } finally {
      setLoadingMonthly(false);
      setLoadingCategory(false);
    }
  }, [year, month, categoryFilter]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadSummaries();
  }, [loadSummaries]);

  return (
    <div className="page">
      <section className="card card--toolbar">
        <h2 className="card__title">Summary Filters</h2>
        <div className="toolbar toolbar--wrap">
          <label className="filter">
            <span className="filter__label">Year</span>
            <select
              className="filter__select"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>

          <label className="filter">
            <span className="filter__label">Month</span>
            <select
              className="filter__select"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </select>
          </label>

          <CategoryFilter
            value={categoryFilter}
            categories={categories}
            onChange={setCategoryFilter}
            label="Category (optional)"
          />
        </div>
      </section>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      <div className="summary-grid">
        <MonthlySummary
          summary={monthlySummary}
          loading={loadingMonthly}
          year={year}
          month={month}
        />
        <CategorySummary summary={categorySummary} loading={loadingCategory} />
      </div>
    </div>
  );
}
