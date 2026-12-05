// docs/api/04-schedule.md — lịch bận trong ngày và kiểm tra trùng. Chỉ Admin.
import { Router } from 'express';
import { requireAuth, requireRoleWithMessage } from '../middleware/auth.js';
import { checkSlot, parseDateQuery, parseSlot, scheduleOf } from '../services/schedule.js';

const router = Router();

router.get(
  '/schedule',
  requireAuth,
  requireRoleWithMessage(['admin'], 'Chỉ Admin được xem lịch nhân viên và phòng.'),
  async (req, res) => {
    res.json(await scheduleOf(parseDateQuery(req.query)));
  },
);

router.post(
  '/schedule/check',
  requireAuth,
  requireRoleWithMessage(['admin'], 'Chỉ Admin được kiểm tra lịch.'),
  async (req, res) => {
    const { clash, reasons, suggestions } = await checkSlot(await parseSlot(req.body));
    res.json({ clash, reasons, suggestions });
  },
);

export default router;
