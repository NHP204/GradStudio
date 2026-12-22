// POST /api/auth/login, GET /api/auth/me — docs/api/01-auth.md.
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { login } from '../services/auth.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Thiếu trường hay sai kiểu (số, object như {"$ne": null}) → 400 cho đúng trường đó.
const loginBody = z.object({
  email: z
    .string({ error: (issue) => (issue.input === undefined ? 'Vui lòng nhập email.' : 'Email phải là chuỗi ký tự.') })
    .trim()
    .toLowerCase()
    .min(1, 'Vui lòng nhập email.')
    .max(254, 'Email tối đa 254 ký tự.')
    .regex(EMAIL_PATTERN, 'Email không đúng định dạng.'),
  password: z
    .string({
      error: (issue) => (issue.input === undefined ? 'Vui lòng nhập mật khẩu.' : 'Mật khẩu phải là chuỗi ký tự.'),
    })
    .min(1, 'Vui lòng nhập mật khẩu.')
    .max(128, 'Mật khẩu tối đa 128 ký tự.'),
});

const router = Router();

router.post('/auth/login', validateBody(loginBody), async (req, res) => {
  res.json(await login(req.body));
});

router.get('/auth/me', requireAuth, (req, res) => {
  const { id, name, role } = req.user;
  res.json({ user: { id, name, role } });
});

export default router;
