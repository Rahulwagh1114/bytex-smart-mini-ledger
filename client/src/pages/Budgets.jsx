import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import http from "../api/http";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import MonthPicker from "../components/MonthPicker";
import { useToast } from "../context/ToastContext";
import {
  currentMonth,
  formatCurrency,
  formatMonth,
} from "../utils/format";

const categories = [
  "Food",
  "Housing",
  "Transport",
  "Bills",
  "Education",
  "Health",
  "Shopping",
  "Entertainment",
  "Other",
];

export default function Budgets() {
  const [month, setMonth] = useState(currentMonth());
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    category: "Food",
    limitAmount: "",
  });
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  async function load() {
    setLoading(true);
    try {
      const { data } = await http.get("/budgets", { params: { month } });
      setItems(data.data);
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [month]);

  async function submit(event) {
    event.preventDefault();
    try {
      await http.post("/budgets", {
        category: form.category,
        month,
        limitAmount: Number(form.limitAmount),
      });
      showToast("Budget saved");
      setForm((current) => ({ ...current, limitAmount: "" }));
      load();
    } catch (error) {
      showToast(error.message, "error");
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete ${item.category} budget?`)) return;
    try {
      await http.delete(`/budgets/${item.id}`);
      showToast("Budget deleted");
      load();
    } catch (error) {
      showToast(error.message, "error");
    }
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <span className="eyebrow">Monthly guardrails</span>
          <h1>Budgets</h1>
          <p>Protect essential spending and power the Safe-to-Spend metric.</p>
        </div>
        <MonthPicker value={month} onChange={setMonth} />
      </section>

      <section className="budget-layout">
        <article className="card">
          <div className="card-heading">
            <div>
              <span className="eyebrow">Create or update</span>
              <h2>{formatMonth(month)} budget</h2>
            </div>
          </div>

          <form className="budget-form" onSubmit={submit}>
            <label className="field">
              <span>Category</span>
              <select
                value={form.category}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
              >
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Monthly limit</span>
              <input
                type="number"
                min="1"
                step="1"
                value={form.limitAmount}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    limitAmount: event.target.value,
                  }))
                }
                placeholder="5000"
                required
              />
            </label>

            <button className="button primary">
              <Plus size={18} />
              Save budget
            </button>
          </form>

          <div className="feature-note">
            <strong>Smart behavior</strong>
            <p>
              Saving the same category and month again updates the existing
              budget instead of creating a duplicate.
            </p>
          </div>
        </article>

        <article className="card">
          <div className="card-heading">
            <div>
              <span className="eyebrow">Progress</span>
              <h2>Active budgets</h2>
            </div>
          </div>

          {loading ? (
            <LoadingState />
          ) : items.length === 0 ? (
            <EmptyState
              title="No budgets set"
              message="Create a category budget to protect future spending."
            />
          ) : (
            <div className="budget-list">
              {items.map((item) => {
                const progress = Math.min(item.percentage, 100);
                const state =
                  item.percentage >= 100
                    ? "over"
                    : item.percentage >= 80
                    ? "warning"
                    : "healthy";

                return (
                  <div className="budget-item" key={item.id}>
                    <div className="budget-item-heading">
                      <div>
                        <strong>{item.category}</strong>
                        <span>
                          {formatCurrency(item.spent)} of{" "}
                          {formatCurrency(item.limitAmount)}
                        </span>
                      </div>
                      <button
                        className="icon-button small danger"
                        onClick={() => remove(item)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <div className="progress-track">
                      <div
                        className={`progress-fill ${state}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div className="budget-meta">
                      <span>{item.percentage}% used</span>
                      <strong>{formatCurrency(item.remaining)} remaining</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
