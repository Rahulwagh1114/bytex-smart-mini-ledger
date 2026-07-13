import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import NotificationPanel from "./NotificationPanel";

export default function Layout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-shell">
        <header className="topbar">
          <div>
            <span className="eyebrow">ByteX challenge submission</span>
            <strong>Financial clarity, without the noise.</strong>
          </div>
          <NotificationPanel />
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
