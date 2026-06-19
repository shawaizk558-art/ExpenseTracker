/**
 * API client for the Expense Tracker backend.
 * Uses relative URLs so Vite's dev proxy forwards /api to FastAPI.
 */

const BASE = "/api/expenses";

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let detail = response.statusText;
    try {
      const body = await response.json();
      detail = body.detail ?? JSON.stringify(body);
    } catch {
      // ignore parse errors
    }
    throw new Error(typeof detail === "string" ? detail : "Request failed");
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

/** Fetch all expenses, optionally filtered by category. */
export function getExpenses(category) {
  const params = new URLSearchParams();
  if (category) {
    params.set("category", category);
  }
  const query = params.toString();
  return request(`${BASE}${query ? `?${query}` : ""}`);
}

/** Create a new expense. */
export function createExpense(data) {
  return request(BASE, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/** Delete a single expense by ID. */
export function deleteExpense(id) {
  return request(`${BASE}/${id}`, { method: "DELETE" });
}

/** Delete multiple expenses by ID. */
export function deleteExpenses(ids) {
  return request(BASE, {
    method: "DELETE",
    body: JSON.stringify({ ids }),
  });
}

/** List distinct categories for filter dropdowns. */
export function getCategories() {
  return request(`${BASE}/categories`);
}

/** Monthly total for a given year and month. */
export function getMonthlySummary(year, month) {
  const params = new URLSearchParams({
    year: String(year),
    month: String(month),
  });
  return request(`${BASE}/summary/monthly?${params}`);
}

/** Category-wise breakdown with optional filters. */
export function getCategorySummary({ year, month, category } = {}) {
  const params = new URLSearchParams();
  if (year != null) params.set("year", String(year));
  if (month != null) params.set("month", String(month));
  if (category) params.set("category", category);
  const query = params.toString();
  return request(`${BASE}/summary/by-category${query ? `?${query}` : ""}`);
}
