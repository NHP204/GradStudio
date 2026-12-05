// GET /api/health — kiểm tra server sống và kết nối được CSDL. Không cần đăng nhập.
import { Router } from 'express';
import { query } from '../db/pool.js';

const router = Router();

router.get('/health', async (req, res) => {
  await query('SELECT 1', []);
  res.json({ status: 'ok' });
});

export default router;
