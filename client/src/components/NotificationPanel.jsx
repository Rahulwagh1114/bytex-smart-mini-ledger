import { useEffect, useState } from "react";
import { Bell, CheckCheck, X } from "lucide-react";
import http from "../api/http";

export default function NotificationPanel() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  async function load() {
    try {
      const { data } = await http.get("/notifications");
      setItems(data.data);
      setUnreadCount(data.unreadCount);
    } catch {
      // Notification failure should not block the rest of the app.
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function markRead(item) {
    if (item.isRead) return;
    await http.patch(`/notifications/${item.id}/read`);
    setItems((current) =>
      current.map((entry) =>
        entry.id === item.id ? { ...entry, isRead: true } : entry
      )
    );
    setUnreadCount((count) => Math.max(count - 1, 0));
  }

  async function markAllRead() {
    await http.patch("/notifications/read-all");
    setItems((current) =>
      current.map((entry) => ({ ...entry, isRead: true }))
    );
    setUnreadCount(0);
  }

  return (
    <div className="notification-shell">
      <button
        className="icon-button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Open notifications"
      >
        <Bell size={21} />
        {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
      </button>

      {open && (
        <div className="notification-panel">
          <div className="panel-heading">
            <div>
              <strong>Notifications</strong>
              <span>{unreadCount} unread</span>
            </div>
            <button className="icon-button small" onClick={() => setOpen(false)}>
              <X size={18} />
            </button>
          </div>

          {items.length === 0 ? (
            <div className="empty-compact">No notifications yet.</div>
          ) : (
            <div className="notification-list">
              {items.map((item) => (
                <button
                  key={item.id}
                  className={`notification-item ${item.isRead ? "" : "unread"}`}
                  onClick={() => markRead(item)}
                >
                  <span className={`notification-dot ${item.kind}`} />
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.message}</small>
                  </span>
                </button>
              ))}
            </div>
          )}

          {items.length > 0 && (
            <button className="text-button panel-action" onClick={markAllRead}>
              <CheckCheck size={17} />
              Mark all as read
            </button>
          )}
        </div>
      )}
    </div>
  );
}
