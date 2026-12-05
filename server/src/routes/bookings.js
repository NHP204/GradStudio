// docs/api/06-bookings.md — booking. Phần này: POST /api/bookings (Admin tạo booking từ đề xuất đã đồng ý).
import { Router } from 'express';
import { requireAuth, requireRoleWithMessage } from '../middleware/auth.js';
import { createBooking } from '../services/bookings.js';

const router = Router();

router.post('/bookings', requireAuth, requireRoleWithMessage(['admin'], 'Chỉ Admin được tạo booking.'), async (req, res) => {
  res.status(201).json(await createBooking(req.user, req.body));
});

export default router;
