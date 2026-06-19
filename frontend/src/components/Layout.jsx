/**
 * App shell with header navigation between Expenses and Summary views.
 */
export default function Layout({ activeTab, onTabChange, children }) {
  return (
    <div className="app">
      <header className="header">
        <div className="header__inner">
          <div className="header__brand">
            <span className="header__logo" aria-hidden="true">$</span>
            <h1 className="header__title">Expense Tracker</h1>
          </div>
          <nav className="nav" aria-label="Main navigation">
            <button
              type="button"
              className={`nav__btn ${activeTab === "expenses" ? "nav__btn--active" : ""}`}
              onClick={() => onTabChange("expenses")}
            >
              Expenses
            </button>
            <button
              type="button"
              className={`nav__btn ${activeTab === "summary" ? "nav__btn--active" : ""}`}
              onClick={() => onTabChange("summary")}
            >
              Summary
            </button>
          </nav>
        </div>
      </header>
      <main className="main">{children}</main>
    </div>
  );
}
