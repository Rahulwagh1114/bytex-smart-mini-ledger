import { Notification } from "../models/index.js";

export async function listNotifications(req, res) {
  const rows = await Notification.findAll({
    order: [["createdAt", "DESC"]],
    limit: 50,
  });

  const unreadCount = await Notification.count({ where: { isRead: false } });

  res.json({
    success: true,
    data: rows,
    unreadCount,
  });
}

export async function markRead(req, res) {
  const notification = await Notification.findByPk(req.params.id);
  if (!notification) {
    const error = new Error("Notification not found");
    error.statusCode = 404;
    throw error;
  }

  await notification.update({ isRead: true });
  res.json({ success: true, data: notification });
}

export async function markAllRead(_req, res) {
  await Notification.update({ isRead: true }, { where: { isRead: false } });
  res.json({ success: true, message: "All notifications marked as read" });
}
