// docs/api/05-proposals.md — Admin đề xuất giờ trong chat; khách trả lời.
// Thứ tự kiểm tra: 401 (requireAuth) → 403 vai trò → 404 → 403 chủ → 400 → 409 (services/proposals.js).
import { Router } from 'express';
import { requireAuth, requireRoleWithMessage } from '../middleware/auth.js';
import { MESSAGES, answer, createProposal } from '../services/proposals.js';

const router = Router();

router.post(
  '/conversations/:id/proposals',
  requireAuth,
  requireRoleWithMessage(['admin'], 'Chỉ Admin được đề xuất giờ.'),
  async (req, res) => {
    res.status(201).json(await createProposal(req.user, req.params.id, req.body));
  },
);

router.post(
  '/proposals/:id/answer',
  requireAuth,
  requireRoleWithMessage(['customer'], MESSAGES.notOwner),
  async (req, res) => {
    res.json(await answer(req.user, req.params.id, req.body));
  },
);

export default router;
