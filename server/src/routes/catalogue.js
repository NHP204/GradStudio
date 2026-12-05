// GET /api/catalogue — công khai; token nếu có gửi thì bỏ qua (docs/api/02-catalogue.md).
import { Router } from 'express';
import { loadCatalogue } from '../db/catalogue.js';

const router = Router();

router.get('/catalogue', async (req, res) => {
  res.json(await loadCatalogue());
});

export default router;
