import express from 'express';
import { db } from '../db.ts';
import { requireAuth } from '../middleware/auth.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';

const router = express.Router();

router.get('/', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const rows = db
      .prepare(
        `SELECT id, title, message, type, is_read, related_job_id, created_at
         FROM notifications
         WHERE user_id = ?
         ORDER BY id DESC
         LIMIT 50`
      )
      .all(req.user!.id) as Array<{
      id: number;
      title: string;
      message: string;
      type: string;
      is_read: number;
      related_job_id: number | null;
      created_at: string;
    }>;

    const notifications = rows.map((r) => ({
      id: r.id,
      title: r.title,
      message: r.message,
      type: r.type,
      isRead: Boolean(r.is_read),
      relatedJobId: r.related_job_id,
      createdAt: r.created_at,
    }));

    const unreadCount = notifications.filter((n) => !n.isRead).length;
    res.json({ notifications, unreadCount });
  } catch (err) {
    console.error('[WorkBridge] Notifications load error:', err);
    res.status(500).json({ error: 'Could not load notifications.' });
  }
});

router.patch('/read-all', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0').run(req.user!.id);
    res.json({ success: true });
  } catch (err) {
    console.error('[WorkBridge] Read all notifications error:', err);
    res.status(500).json({ error: 'Could not mark notifications as read.' });
  }
});

router.patch('/:id/read', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const notificationId = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(notificationId) || notificationId <= 0) {
      res.status(400).json({ error: 'Invalid notification ID.' });
      return;
    }

    const result = db
      .prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?')
      .run(notificationId, req.user!.id);

    if (result.changes === 0) {
      res.status(404).json({ error: 'Notification not found.' });
      return;
    }

    res.json({ success: true });
  } catch (err) {
    console.error('[WorkBridge] Read notification error:', err);
    res.status(500).json({ error: 'Could not update notification.' });
  }
});

export default router;
