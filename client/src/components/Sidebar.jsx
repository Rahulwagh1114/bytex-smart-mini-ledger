import { NavLink } from "react-router-dom";
import { BarChart3, Landmark, ListChecks, WalletCards } from "lucide-react";

const links = [
  { to: "/", label: "Dashboard", icon: BarChart3 },
  { to: "/transactions", label: "Transactions", icon: ListChecks },
  { to: "/budgets", label: "Budgets", icon: WalletCards },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <Landmark size={24} />
        </div>
        <div>
          <strong>LedgerIQ</strong>
          <span>Smart Mini-Ledger</span>
        </div>
      </div>

      <nav className="nav-list">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`
            }
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-card">
        <span className="eyebrow">Unique feature</span>
        <strong>Spending Pulse</strong>
        <p>Personalized anomaly detection based on your own spending history.</p>
      </div>
    </aside>
  );
}
