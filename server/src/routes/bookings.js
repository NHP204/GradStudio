// docs/api/06-bookings.md — tạo, xem, đổi giờ, hủy booking.
// Thứ tự kiểm tra: 401 (requireAuth) → 403 vai trò → 404 → 403 chủ / được giao → 400 → 409 (services/bookings.js).
import { Router } from 'express';
import { requireAuth, requireRole, requireRoleWithMessage } from '../middleware/auth.js';
import { cancelBooking, createBooking, getBookingFor, listBookings, rescheduleBooking } from '../services/bookings.js';

const router = Router();

router.post(
  '/bookings',
  requireAuth,
  requireRoleWithMessage(['admin'], 'Chỉ Admin được tạo booking.'),
  async (req, res) => {
    res.status(201).json(await createBooking(req.user, req.body));
  },
);

router.get('/bookings', requireAuth, requireRole('customer', 'admin'), async (req, res) => {
  res.json({ bookings: await listBookings(req.user) });
});

router.get('/bookings/:code', requireAuth, requireRole('customer', 'admin', 'staff'), async (req, res) => {
  res.json({ booking: await getBookingFor(req.user, req.params.code) });
});

router.patch(
  '/bookings/:code',
  requireAuth,
  requireRoleWithMessage(['admin'], 'Chỉ Admin được đổi giờ booking.'),
  async (req, res) => {
    res.json(await rescheduleBooking(req.params.code, req.body));
  },
);

router.post(
  '/bookings/:code/cancel',
  requireAuth,
  requireRoleWithMessage(['admin'], 'Chỉ Admin được hủy booking. Bạn hãy nhắn studio trong chat.'),
  async (req, res) => {
    res.json(await cancelBooking(req.params.code));
  },
);

export default router;
