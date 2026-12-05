// Nhắc lịch (docs/api/08-reminders.md; PO PA#4 C12, C13).
// - Tạo khi booking sang Đã đặt lịch (cọc thành công, hoặc đổi giờ theo C1); Chờ cọc 30% không có nhắc.
// - Mốc = việc sớm nhất (makeup nếu có, không thì chụp); sendAt = mốc − reminderHoursBefore tại lúc tạo/đổi.
// - Đổi giờ: nhắc chưa gửi (Đã lên lịch, Gửi lỗi) sửa tại chỗ; mọi nhắc đã gửi → tạo nhắc mới r-<mã>-<n>.
// - Hủy: xoá mọi nhắc của booking.
// Các hàm ghi chạy trong transaction của người gọi (tx); cặp R9 (gửi email) dùng lại reminderTiming.
import { query } from '../db/pool.js';
import {
  deleteBookingReminders, insertReminder, listBookingReminders, listCustomerReminders, reminderHoursBefore,
  rescheduleReminder,
} from '../db/reminders.js';
import { realNow } from '../config.js';
import { toStudioIso } from '../time.js';

const ddmmyyyy = (date) => date.split('-').reverse().join('/');

/**
 * Mốc sớm nhất của booking và giờ gửi nhắc theo cài đặt hiện tại.
 * @param {{date: string, makeup: {start: string}|null, shoot: {start: string}}} booking đối tượng booking (06-bookings.md)
 */
export async function reminderTiming(db, booking) {
  const first = booking.makeup ?? booking.shoot;
  const what = booking.makeup ? 'Makeup' : 'Chụp ảnh';
  const hours = await reminderHoursBefore(db);
  const startsAt = Date.parse(`${booking.date}T${first.start}:00+07:00`);
  return {
    milestone: `${what} ${first.start} · ${ddmmyyyy(booking.date)}`,
    sendAt: new Date(startsAt - hours * 60 * 60 * 1000),
  };
}

/**
 * Booking vừa sang Đã đặt lịch hoặc vừa đổi giờ: có nhắc chưa gửi thì sửa tại chỗ (về Đã lên lịch);
 * chưa có nhắc nào, hoặc mọi nhắc đã gửi, thì tạo nhắc mới (C12).
 */
export async function scheduleReminder(tx, booking) {
  const { milestone, sendAt } = await reminderTiming(tx, booking);
  const reminders = await listBookingReminders(tx, booking.code);
  const unsent = reminders.filter((r) => r.emailStatus !== 'Đã gửi');
  if (unsent.length > 0) {
    for (const r of unsent) await rescheduleReminder(tx, r.id, milestone, sendAt);
    return;
  }
  const seq = reminders.length === 0 ? 1 : Math.max(...reminders.map((r) => r.seq)) + 1;
  await insertReminder(tx, { bookingCode: booking.code, seq, milestone, sendAt, now: realNow() });
}

/** Hủy booking: nhắc bị xoá, nhắc chưa gửi không bao giờ được gửi (PO #3, R9). */
export async function removeReminders(tx, bookingCode) {
  await deleteBookingReminders(tx, bookingCode);
}

/** GET /api/reminders — nhắc của booking của khách đang đăng nhập. */
export async function remindersOf(customerId) {
  const rows = await listCustomerReminders({ query }, customerId);
  return rows.map((r) => ({ ...r, sendAt: toStudioIso(r.sendAt) }));
}
