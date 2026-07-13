import { useEffect, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Landmark,
  PiggyBank,
  ShieldCheck,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import http from "../api/http";
import MonthPicker from "../components/MonthPicker";
import StatCard from "../components/StatCard";
import LoadingState from "../components/LoadingState";
import EmptyState from "../components/EmptyState";
import { currentMonth, formatCurrency, formatMonth } from "../utils/format";

const pieColors = ["#5b6cff", "#8b5cf6", "#14b8a6", "#f59e0b", "#ef4444", "#64748b"];

export default function Dashboard() {
  const [month, setMonth] = useState(currentMonth());
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [summaryResponse, categoryResponse, trendResponse] =
          await Promise.all([
            http.get("/dashboard/summary", { params: { month } }),
            http.get("/dashboard/categories", { params: { month } }),
            http.get("/dashboard/trends", { params: { months: 6 } }),
          ]);

        setSummary(summaryResponse.data.data);
        setCategories(categoryResponse.data.data);
        setTrends(trendResponse.data.data);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [month]);

  if (loading) return <LoadingState label="Building your financial overview..." />;

  if (error) {
    return <div className="error-banner">{error}</div>;
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <span className="eyebrow">Financial overview</span>
          <h1>{formatMonth(month)}</h1>
          <p>Track cash flow, protected budget, and personalized spending signals.</p>
        </div>
        <MonthPicker value={month} onChange={setMonth} />
      </section>

      <section className="stats-grid">
        <StatCard
          label="Total income"
          value={formatCurrency(summary.income)}
          helper="Money received this month"
          icon={ArrowUpRight}
          tone="income"
        />
        <StatCard
          label="Total expense"
          value={formatCurrency(summary.expense)}
          helper="Money spent this month"
          icon={ArrowDownRight}
          tone="expense"
        />
        <StatCard
          label="Current balance"
          value={formatCurrency(summary.balance)}
          helper={`${summary.savingsRate.toFixed(1)}% savings rate`}
          icon={Landmark}
        />
        <StatCard
          label="Safe to spend"
          value={formatCurrency(summary.safeToSpend)}
          helper={`${formatCurrency(summary.remainingBudget)} budget protected`}
          icon={ShieldCheck}
          tone="safe"
        />
      </section>

      <section className="dashboard-grid">
        <article className="card chart-card large">
          <div className="card-heading">
            <div>
              <span className="eyebrow">Six-month trend</span>
              <h2>Income vs expense</h2>
            </div>
            <PiggyBank size={22} />
          </div>

          <div className="chart-frame">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis width={72} tickFormatter={(value) => `₹${value / 1000}k`} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#14b8a6"
                  fill="url(#incomeFill)"
                  strokeWidth={3}
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="#f97316"
                  fill="url(#expenseFill)"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="card chart-card">
          <div className="card-heading">
            <div>
              <span className="eyebrow">Expense mix</span>
              <h2>By category</h2>
            </div>
          </div>

          {categories.length === 0 ? (
            <EmptyState
              title="No expense data"
              message="Add an expense to see the category breakdown."
            />
          ) : (
            <>
              <div className="pie-frame">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categories}
                      dataKey="total"
                      nameKey="category"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={3}
                    >
                      {categories.map((item, index) => (
                        <Cell
                          key={item.category}
                          fill={pieColors[index % pieColors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="legend-list">
                {categories.slice(0, 5).map((item, index) => (
                  <div key={item.category}>
                    <span
                      className="legend-dot"
                      style={{ background: pieColors[index % pieColors.length] }}
                    />
                    <span>{item.category}</span>
                    <strong>{formatCurrency(item.total)}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </article>
      </section>

      <section className="insight-banner">
        <div className="insight-icon">
          <ShieldCheck size={24} />
        </div>
        <div>
          <span className="eyebrow">How Safe-to-Spend works</span>
          <h3>Your remaining monthly budgets stay protected.</h3>
          <p>
            LedgerIQ subtracts the unspent portion of active budgets from your
            current balance before showing disposable funds.
          </p>
        </div>
      </section>
    </div>
  );
}
