// Router gắn dưới /api. Mỗi tài nguyên một file trong routes/ (thêm dần theo docs/api/).
import { Router } from 'express';
import health from './health.js';
import auth from './auth.js';
import catalogue from './catalogue.js';
import conversations from './conversations.js';
import schedule from './schedule.js';
import proposals from './proposals.js';
import bookings from './bookings.js';
import payments from './payments.js';
import reminders from './reminders.js';
import jobs from './jobs.js';
import photos from './photos.js';
import admins from './admins.js';
import settings from './settings.js';

const api = Router();

api.use(health);
api.use(auth);
api.use(catalogue);
api.use(conversations);
api.use(schedule);
api.use(proposals);
api.use(bookings);
api.use(payments);
api.use(reminders);
api.use(jobs);
api.use(photos);
api.use(admins);
api.use(settings);

export default api;
