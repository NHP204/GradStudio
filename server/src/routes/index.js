// Router gắn dưới /api. Mỗi tài nguyên một file trong routes/ (thêm dần theo docs/api/).
import { Router } from 'express';
import health from './health.js';
import auth from './auth.js';

const api = Router();

api.use(health);
api.use(auth);

export default api;
