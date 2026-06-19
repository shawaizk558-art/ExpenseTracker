/** Format an ISO date string for display. */
export function formatDate(dateString) {
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Today's date as YYYY-MM-DD for form defaults. */
export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

/** Current year and month (1–12). */
export function currentYearMonth() {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function monthLabel(month) {
  return MONTH_NAMES[month - 1] ?? "";
}
