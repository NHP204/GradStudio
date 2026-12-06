// docs/api/11-admin.md — GET/POST /api/admins: Superadmin xem và tạo tài khoản Admin.
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRoleWithMessage } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { admins, createAdmin } from '../services/admin.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_MESSAGE = 'Vui lòng nhập tên (1–100 ký tự).';
const PASSWORD_MIN_MESSAGE = 'Mật khẩu tối thiểu 8 ký tự.';

// Trường lạ (kể cả "role") bị zod bỏ đi: vai trò tài khoản mới luôn là admin.
const createBody = z.object({
  name: z.string({ error: NAME_MESSAGE }).trim().min(1, NAME_MESSAGE).max(100, NAME_MESSAGE),
  email: z
    .string({ error: (issue) => (issue.input === undefined ? 'Vui lòng nhập email.' : 'Email phải là chuỗi ký tự.') })
    .trim()
    .toLowerCase()
    .min(1, 'Vui lòng nhập email.')
    .max(254, 'Email tối đa 254 ký tự.')
    .regex(EMAIL_PATTERN, 'Email không đúng định dạng.'),
  password: z
    .string({ error: (issue) => (issue.input === undefined ? PASSWORD_MIN_MESSAGE : 'Mật khẩu phải là chuỗi ký tự.') })
    .min(8, PASSWORD_MIN_MESSAGE)
    .max(128, 'Mật khẩu tối đa 128 ký tự.'),
});

const onlySuperadmin = requireRoleWithMessage(['superadmin'], 'Chỉ Superadmin quản lý tài khoản Admin.');
const router = Router();

router.get('/admins', requireAuth, onlySuperadmin, async (req, res) => {
  res.json({ admins: await admins() });
});

// Thứ tự lỗi 401 → 403 → 400 → 409.
router.post('/admins', requireAuth, onlySuperadmin, validateBody(createBody), async (req, res) => {
  res.status(201).json({ admin: await createAdmin(req.body) });
});

export default router;
