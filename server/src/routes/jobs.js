// docs/api/09-jobs.md — việc được giao cho nhân viên.
import { Router } from 'express';
import { requireAuth, requireRoleWithMessage } from '../middleware/auth.js';
import { jobsOf, updateJobStatus } from '../services/jobs.js';

const router = Router();

router.get(
  '/jobs',
  requireAuth,
  requireRoleWithMessage(['staff'], 'Chỉ nhân viên xem được việc được giao.'),
  async (req, res) => {
    res.json({ jobs: await jobsOf(req.user.id) });
  },
);

router.patch(
  '/jobs/:id',
  requireAuth,
  requireRoleWithMessage(['staff'], 'Chỉ nhân viên cập nhật được việc được giao.'),
  async (req, res) => {
    res.json(await updateJobStatus(req.user, req.params.id, req.body));
  },
);

export default router;
