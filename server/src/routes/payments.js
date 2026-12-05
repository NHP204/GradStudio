// docs/api/07-payments.md — lần thanh toán VNPay và kết quả trả về.
// Thứ tự kiểm tra: 401 (requireAuth) → 403 vai trò → 404 → 403 chủ → 400 → 409 (services/payments.js).
import { Router } from 'express';
import { requireAuth, requireRoleWithMessage } from '../middleware/auth.js';
import { MESSAGES, applyVnpayReturn, createPayment, getPaymentFor } from '../services/payments.js';

const router = Router();

/** vnp_IpAddr: địa chỉ IPv4 của request (bỏ tiền tố IPv6 ánh xạ "::ffff:"). */
function clientIp(req) {
  const ip = (req.ip || req.socket?.remoteAddress || '').replace(/^::ffff:/, '');
  return ip === '' || ip === '::1' ? '127.0.0.1' : ip;
}

router.post(
  '/bookings/:code/payments',
  requireAuth,
  requireRoleWithMessage(['customer'], MESSAGES.notOwner),
  async (req, res) => {
    res.status(201).json(await createPayment(req.user, req.params.code, req.body, clientIp(req)));
  },
);

router.get(
  '/payments/:id',
  requireAuth,
  requireRoleWithMessage(['customer'], 'Bạn không có quyền xem lần thanh toán này.'),
  async (req, res) => {
    res.json({ payment: await getPaymentFor(req.user, req.params.id) });
  },
);

// Không cần token: chữ ký VNPay là bằng chứng (phiên có thể đã hết hạn khi khách ở trang VNPay).
router.post('/payments/vnpay-return', async (req, res) => {
  res.json(await applyVnpayReturn(req.body));
});

export default router;
