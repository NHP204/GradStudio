// docs/api/11-admin.md — GET/PUT /api/settings: cài đặt hệ thống (Superadmin).
// Lỗi theo khoá có dấu chấm của hợp đồng: openingHours, openingHours.weekday, openingHours.weekend, reminderHoursBefore.
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRoleWithMessage } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { settings, updateSettings } from '../services/admin.js';

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAY_NAMES = { weekday: 'ngày thường', weekend: 'cuối tuần' };

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

// Một khung {open, close}: mọi lỗi gắn vào chính khung đó (openingHours.weekday / .weekend), không vào .open/.close.
function checkDay(value, key, ctx) {
  if (!isObject(value)) {
    ctx.addIssue({ code: 'custom', path: [key], message: `Nhập giờ mở và đóng cửa ${DAY_NAMES[key]} (HH:MM).` });
    return;
  }
  const { open, close } = value;
  if (typeof open !== 'string' || typeof close !== 'string' || !HHMM.test(open) || !HHMM.test(close)) {
    ctx.addIssue({ code: 'custom', path: [key], message: 'Giờ mở và đóng cửa phải dạng HH:MM (24 giờ).' });
    return;
  }
  // HH:MM cùng độ dài: so chuỗi đúng bằng so giờ.
  if (close <= open) ctx.addIssue({ code: 'custom', path: [key], message: 'Giờ đóng cửa phải sau giờ mở cửa.' });
}

const openingHours = z
  .any()
  .superRefine((value, ctx) => {
    if (!isObject(value)) {
      ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập giờ mở cửa ngày thường và cuối tuần.' });
      return;
    }
    checkDay(value.weekday, 'weekday', ctx);
    checkDay(value.weekend, 'weekend', ctx);
  })
  .transform((value) => ({
    weekday: { open: value.weekday.open, close: value.weekday.close },
    weekend: { open: value.weekend.open, close: value.weekend.close },
  }));

const HOURS_MESSAGE = 'Nhập số giờ từ 1 đến 168.';
const settingsBody = z.object({
  openingHours,
  reminderHoursBefore: z
    .number({ error: HOURS_MESSAGE })
    .int(HOURS_MESSAGE)
    .min(1, HOURS_MESSAGE)
    .max(168, HOURS_MESSAGE),
});

const onlySuperadmin = requireRoleWithMessage(['superadmin'], 'Chỉ Superadmin xem và đổi cài đặt hệ thống.');
const router = Router();

router.get('/settings', requireAuth, onlySuperadmin, async (req, res) => {
  res.json(await settings());
});

// Thứ tự lỗi 401 → 403 → 400.
router.put('/settings', requireAuth, onlySuperadmin, validateBody(settingsBody), async (req, res) => {
  res.json(await updateSettings(req.body));
});

export default router;
