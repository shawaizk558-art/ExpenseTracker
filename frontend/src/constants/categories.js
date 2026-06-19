/**
 * Predefined expense categories shown in forms and filter dropdowns.
 * Custom categories from existing expenses are merged in at runtime.
 */
export const PREDEFINED_CATEGORIES = [
  "Food",
  "Transport",
  "Bills",
  "Rent",
  "Utilities",
  "Groceries",
  "Shopping",
  "Entertainment",
  "Health",
  "Education",
  "Travel",
  "Subscriptions",
  "Personal Care",
  "Gifts",
  "Insurance",
  "Savings",
  "Other",
];

/** Merge API categories with predefined list, sorted alphabetically (Other last). */
export function mergeCategories(apiCategories = []) {
  const merged = [...new Set([...PREDEFINED_CATEGORIES, ...apiCategories])];
  return merged.sort((a, b) => {
    if (a === "Other") return 1;
    if (b === "Other") return -1;
    return a.localeCompare(b);
  });
}
