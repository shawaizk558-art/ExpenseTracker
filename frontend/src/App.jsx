import { useState } from "react";
import Layout from "./components/Layout";
import ExpensesPage from "./pages/ExpensesPage";
import SummaryPage from "./pages/SummaryPage";

export default function App() {
  const [activeTab, setActiveTab] = useState("expenses");

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === "expenses" ? <ExpensesPage /> : <SummaryPage />}
    </Layout>
  );
}
