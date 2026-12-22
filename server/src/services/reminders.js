// Nhắc lịch (docs/api/08-reminders.md; PO PA#4 C12, C13).
// - Tạo khi booking sang Đã đặt lịch (cọc thành công, hoặc đổi giờ theo C1); Chờ cọc 30% không có nhắc.
// - Mốc = việc sớm nhất (makeup nếu có, không thì chụp); sendAt = mốc − reminderHoursBefore tại lúc tạo/đổi.
// - Đổi giờ: nhắc chưa gửi (Đã lên lịch, Gửi lỗi) sửa tại chỗ; mọi nhắc đã gửi → tạo nhắc mới r-<mã>-<n>.
// - Hủy: xoá mọi nhắc của booking.
// Các hàm ghi chạy trong transaction của người gọi (tx); cặp R9 (gửi email) dùng lại reminderTiming.
import { query, transaction } from '../db/pool.js';
import {
  claimDueReminder,
  deleteBookingReminders,
  insertReminder,
  listBookingReminders,
  listCustomerReminders,
  markReminderFailed,
  markReminderSent,
  reminderHoursBefore,
  rescheduleReminder,
} from '../db/reminders.js';
import config, { appNow, realNow } from '../config.js';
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

/** Thư nhắc lịch theo mẫu của 08-reminders.md (Nội dung email nhắc lịch). */
export function reminderEmail(r) {
  const place = `GradStudio, ${r.roomName} — ${config.studioAddress}`;
  return {
    from: config.smtp.from,
    to: r.email,
    subject: `GradStudio nhắc lịch ${r.bookingCode} — ${r.milestone}`,
    text: [
      `Chào ${r.customerName},`,
      `Studio nhắc bạn lịch chụp của booking ${r.bookingCode}:`,
      `- Bắt đầu: ${r.milestone} (chụp ${r.shootStart}–${r.shootEnd})`,
      `- Địa điểm: ${place}`,
      'Hẹn gặp bạn!',
    ].join('\n'),
  };
}

/**
 * Lý do gửi lỗi lưu vào last_error (không trả ra API): err.message, không thì err.code (vd. ECONNREFUSED — lỗi kết nối
 * của nodemailer có message rỗng), không thì câu mặc định. markReminderFailed cắt 500 ký tự.
 */
function sendErrorText(err) {
  if (typeof err?.message === 'string' && err.message.trim() !== '') return err.message;
  if (typeof err?.code === 'string' && err.code.trim() !== '') return err.code;
  return 'Lỗi gửi thư không rõ.';
}

/**
 * npm run reminders (R9, C12, C13): gửi email mọi nhắc Đã lên lịch đã đến hạn (sendAt ≤ APP_NOW) của booking chưa hủy.
 * Mỗi nhắc: khoá dòng (SKIP LOCKED), gửi qua transport (nodemailer hoặc object có sendMail), rồi Đã gửi / Gửi lỗi
 * trong cùng giao dịch — nên không gửi trùng, kể cả khi hai lần chạy chồng nhau.
 * @param {{transport: {sendMail: (message: object) => Promise<unknown>}}} options
 * @returns {Promise<{sent: number, failed: number}>}
 */
export async function sendDueReminders({ transport }) {
  if (!transport || typeof transport.sendMail !== 'function')
    throw new TypeError('sendDueReminders: thiếu transport.sendMail.');
  const now = appNow();
  let sent = 0;
  let failed = 0;
  for (;;) {
    const outcome = await transaction(async (tx) => {
      const due = await claimDueReminder(tx, now);
      if (!due) return null;
      if (!due.email) {
        await markReminderFailed(tx, due.id, 'Khách không có email.');
        return 'failed';
      }
      try {
        await transport.sendMail(reminderEmail(due));
      } catch (err) {
        await markReminderFailed(tx, due.id, sendErrorText(err));
        return 'failed';
      }
      await markReminderSent(tx, due.id, realNow());
      return 'sent';
    });
    if (outcome === null) break;
    if (outcome === 'sent') sent += 1;
    else failed += 1;
  }
  return { sent, failed };
}
