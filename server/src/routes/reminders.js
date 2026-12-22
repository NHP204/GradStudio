// docs/api/08-reminders.md — GET /api/reminders: nhắc lịch của khách đang đăng nhập.
import { Router } from 'express';
import { requireAuth, requireRoleWithMessage } from '../middleware/auth.js';
import { remindersOf } from '../services/reminders.js';

const router = Router();

router.get(
  '/reminders',
  requireAuth,
  requireRoleWithMessage(['customer'], 'Chỉ khách có nhắc lịch.'),
  async (req, res) => {
    res.json({ reminders: await remindersOf(req.user.id) });
  },
);

export default router;
