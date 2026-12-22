// Booking giữ chỗ (Đã đặt lịch), đổi giờ và hủy: việc được giao và nhắc lịch đi theo booking.
// Dùng chung cho: cọc thành công (07-payments.md, R4), đổi giờ theo C1 và đổi giờ / hủy (06-bookings.md).
// Mọi hàm chạy trong transaction của người gọi (tx).
// - Việc (09-jobs.md): tạo khi sang Đã đặt lịch — Makeup (nếu có), Chụp ảnh, Chỉnh ảnh, đúng người đã chọn (C11).
// - Nhắc (08-reminders.md): services/reminders.js.
import { getBooking, setBookingStatus } from '../db/bookings.js';
import { insertJob, markJobsCancelled, reassignJob } from '../db/jobs.js';
import { realNow } from '../config.js';
import { removeReminders, scheduleReminder } from './reminders.js';

const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);

/**
 * Booking sang Đã đặt lịch: tạo các việc và nhắc lịch (đã có thì không tạo lại).
 * @param {string} code
 * @param {string} editStaffId người chỉnh ảnh đã chọn khi tạo booking
 */
export async function holdBooking(tx, code, editStaffId) {
  await setBookingStatus(tx, code, 'Đã đặt lịch');
  const booking = await getBooking(tx, code);
  const number = code.slice('GS-'.length);
  const now = realNow();
  const shootType = lowerFirst(booking.shootType);

  if (booking.makeup) {
    await insertJob(tx, {
      id: `j-${number}-makeup`,
      bookingCode: code,
      kind: 'Makeup',
      staffId: booking.makeup.staff.id,
      note: `Makeup chụp ${shootType}.`,
      now,
    });
  }
  await insertJob(tx, {
    id: `j-${number}-shoot`,
    bookingCode: code,
    kind: 'Chụp ảnh',
    staffId: booking.shoot.staff.id,
    note: `Chụp ${shootType} — ${booking.package.name}.`,
    now,
  });
  await insertJob(tx, {
    id: `j-${number}-edit`,
    bookingCode: code,
    kind: 'Chỉnh ảnh',
    staffId: editStaffId,
    note: `Chỉnh ${booking.package.editedPhotos} ảnh khách chọn, sau khi khách chọn ảnh.`,
    now,
  });

  await scheduleReminder(tx, booking);
}

/**
 * Booking Đã đặt lịch vừa đổi giờ: việc đổi người theo người mới (ngày, giờ, nơi đọc từ booking — PO #5),
 * nhắc lịch tính lại theo mốc mới (C12).
 */
export async function afterReschedule(tx, code) {
  const booking = await getBooking(tx, code);
  if (booking.status !== 'Đã đặt lịch') return;
  const now = realNow();
  if (booking.makeup) await reassignJob(tx, code, 'Makeup', booking.makeup.staff.id, now);
  await reassignJob(tx, code, 'Chụp ảnh', booking.shoot.staff.id, now);
  await scheduleReminder(tx, booking);
}

/** Hủy: Đã hủy, nhả người và phòng (chỉ Đã đặt lịch làm bận), xoá nhắc, việc ghi "Booking đã hủy — " (PO #3, C8). */
export async function cancelBookingEffects(tx, code) {
  await setBookingStatus(tx, code, 'Đã hủy');
  await removeReminders(tx, code);
  await markJobsCancelled(tx, code, realNow());
}
