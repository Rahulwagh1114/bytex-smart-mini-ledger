import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { today } from "../utils/format";

const categories = [
  "Salary",
  "Freelance",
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

const initialState = {
  title: "",
  amount: "",
  type: "expense",
  category: "Food",
  transactionDate: today(),
  note: "",
};

export default function TransactionForm({
  transaction,
  onClose,
  onSubmit,
  submitting,
}) {
  const [form, setForm] = useState(initialState);

  useEffect(() => {
    if (transaction) {
      setForm({
        title: transaction.title,
        amount: transaction.amount,
        type: transaction.type,
        category: transaction.category,
        transactionDate: transaction.transactionDate,
        note: transaction.note || "",
      });
    }
  }, [transaction]);

  function update(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function submit(event) {
    event.preventDefault();
    onSubmit({
      ...form,
      amount: Number(form.amount),
      note: form.note || null,
    });
  }

  return (
    <div className="modal-backdrop">
      <section className="modal-card">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">
              {transaction ? "Update record" : "New record"}
            </span>
            <h2>{transaction ? "Edit transaction" : "Add transaction"}</h2>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={submit} className="form-grid">
          <label className="field span-2">
            <span>Title</span>
            <input
              name="title"
              value={form.title}
              onChange={update}
              minLength="2"
              maxLength="120"
              placeholder="e.g. Client payment"
              required
            />
          </label>

          <label className="field">
            <span>Amount</span>
            <input
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={update}
              placeholder="0"
              required
            />
          </label>

          <label className="field">
            <span>Type</span>
            <select name="type" value={form.type} onChange={update}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </label>

          <label className="field">
            <span>Category</span>
            <select name="category" value={form.category} onChange={update}>
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Date</span>
            <input
              name="transactionDate"
              type="date"
              value={form.transactionDate}
              max={today()}
              onChange={update}
              required
            />
          </label>

          <label className="field span-2">
            <span>Note (optional)</span>
            <textarea
              name="note"
              value={form.note}
              onChange={update}
              rows="3"
              maxLength="500"
              placeholder="Add useful context"
            />
          </label>

          <div className="form-actions span-2">
            <button type="button" className="button secondary" onClick={onClose}>
              Cancel
            </button>
            <button className="button primary" disabled={submitting}>
              {submitting ? "Saving..." : transaction ? "Save changes" : "Add transaction"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
