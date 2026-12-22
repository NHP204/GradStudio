// docs/api/03-conversations.md — hội thoại, tin nhắn, yêu cầu đặt chụp.
// Thứ tự kiểm tra: 401 (requireAuth) → 403 vai trò (requireRole) → 404 → 403 chủ → 400 → 409 (services/conversations.js).
import { Router } from 'express';
import { requireAuth, requireRole, requireRoleWithMessage } from '../middleware/auth.js';
import {
  MESSAGES,
  listConversations,
  getConversation,
  postToConversation,
  postFromServicePage,
  postBookingRequest,
} from '../services/conversations.js';

const router = Router();
const customerOrAdmin = [requireAuth, requireRole('customer', 'admin')];

router.get('/conversations', ...customerOrAdmin, async (req, res) => {
  res.json({ conversations: await listConversations(req.user) });
});

router.get('/conversations/:id', ...customerOrAdmin, async (req, res) => {
  res.json({ conversation: await getConversation(req.user, req.params.id) });
});

router.post('/conversations/:id/messages', ...customerOrAdmin, async (req, res) => {
  res.status(201).json(await postToConversation(req.user, req.params.id, req.body));
});

router.post(
  '/messages',
  requireAuth,
  requireRoleWithMessage(['customer'], MESSAGES.adminUsesConversation),
  async (req, res) => {
    res.status(201).json(await postFromServicePage(req.user, req.body));
  },
);

router.post('/booking-requests', requireAuth, requireRole('customer'), async (req, res) => {
  res.status(201).json(await postBookingRequest(req.user, req.body));
});

export default router;
