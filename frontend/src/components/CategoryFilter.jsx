import { mergeCategories } from "../constants/categories";

/**
 * Dropdown to filter expenses or summaries by category.
 */
export default function CategoryFilter({ value, categories, onChange, label = "Filter by category" }) {
  const options = mergeCategories(categories);

  return (
    <label className="filter">
      <span className="filter__label">{label}</span>
      <select
        className="filter__select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">All categories</option>
        {options.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>
    </label>
  );
}
