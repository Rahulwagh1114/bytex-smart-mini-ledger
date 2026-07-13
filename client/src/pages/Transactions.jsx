import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import http from "../api/http";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import TransactionForm from "../components/TransactionForm";
import { useToast } from "../context/ToastContext";
import { formatCurrency } from "../utils/format";

export default function Transactions() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    category: "",
  });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  const load = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");
      try {
        const { data } = await http.get("/transactions", {
          params: {
            page,
            limit: 10,
            ...(filters.search && { search: filters.search }),
            ...(filters.type && { type: filters.type }),
            ...(filters.category && { category: filters.category }),
          },
        });
        setItems(data.data);
        setPagination(data.pagination);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    const timeout = window.setTimeout(() => load(1), 250);
    return () => window.clearTimeout(timeout);
  }, [load]);

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
  }

  async function submitTransaction(payload) {
    setSubmitting(true);
    try {
      if (editing) {
        await http.patch(`/transactions/${editing.id}`, payload);
        showToast("Transaction updated");
      } else {
        await http.post("/transactions", payload);
        showToast("Transaction added. Insights have been refreshed.");
      }
      closeForm();
      load(pagination.page);
    } catch (submitError) {
      showToast(submitError.message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function remove(item) {
    const confirmed = window.confirm(`Delete "${item.title}"?`);
    if (!confirmed) return;

    try {
      await http.delete(`/transactions/${item.id}`);
      showToast("Transaction deleted");
      load(items.length === 1 ? Math.max(pagination.page - 1, 1) : pagination.page);
    } catch (deleteError) {
      showToast(deleteError.message, "error");
    }
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <span className="eyebrow">Ledger records</span>
          <h1>Transactions</h1>
          <p>Search, filter, edit, and maintain a reliable financial history.</p>
        </div>
        <button className="button primary" onClick={() => setFormOpen(true)}>
          <Plus size={19} />
          Add transaction
        </button>
      </section>

      <section className="card">
        <div className="filters-row">
          <label className="search-box">
            <Search size={19} />
            <input
              value={filters.search}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  search: event.target.value,
                }))
              }
              placeholder="Search title, category, note..."
            />
          </label>

          <select
            value={filters.type}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                type: event.target.value,
              }))
            }
          >
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <input
            placeholder="Category"
            value={filters.category}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                category: event.target.value,
              }))
            }
          />
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState
            title="No transactions found"
            message="Adjust the filters or add your first transaction."
          />
        ) : (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Transaction</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.title}</strong>
                        <small>{item.note || "No note"}</small>
                      </td>
                      <td>{item.category}</td>
                      <td>{item.transactionDate}</td>
                      <td>
                        <span className={`status-pill ${item.type}`}>
                          {item.type}
                        </span>
                      </td>
                      <td className={`amount ${item.type}`}>
                        {item.type === "income" ? "+" : "-"}
                        {formatCurrency(item.amount)}
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            className="icon-button small"
                            onClick={() => {
                              setEditing(item);
                              setFormOpen(true);
                            }}
                            aria-label="Edit transaction"
                          >
                            <Pencil size={17} />
                          </button>
                          <button
                            className="icon-button small danger"
                            onClick={() => remove(item)}
                            aria-label="Delete transaction"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <span>
                {pagination.total} transaction{pagination.total === 1 ? "" : "s"}
              </span>
              <div>
                <button
                  className="icon-button small"
                  onClick={() => load(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                >
                  <ChevronLeft size={18} />
                </button>
                <span>
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  className="icon-button small"
                  onClick={() => load(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {formOpen && (
        <TransactionForm
          transaction={editing}
          onClose={closeForm}
          onSubmit={submitTransaction}
          submitting={submitting}
        />
      )}
    </div>
  );
}
