import { Inbox } from "lucide-react";

export default function EmptyState({ title, message }) {
  return (
    <div className="empty-state">
      <Inbox size={34} />
      <strong>{title}</strong>
      <p>{message}</p>
    </div>
  );
}
