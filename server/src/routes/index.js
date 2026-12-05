// Router gắn dưới /api. Mỗi tài nguyên một file trong routes/ (thêm dần theo docs/api/).
import { Router } from 'express';
import health from './health.js';

const api = Router();

api.use(health);

export default api;
