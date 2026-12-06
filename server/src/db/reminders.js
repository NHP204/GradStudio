// Truy vấn nhắc lịch (docs/api/08-reminders.md). Dữ liệu của request luôn là tham số $1, $2….

/** reminderHoursBefore của cài đặt hệ thống tại lúc gọi (C13). */
export async function reminderHoursBefore(db) {
  const { rows } = await db.query('SELECT reminder_hours_before FROM settings', []);
  return rows[0].reminder_hours_before;
}

/** Các nhắc của booking, cũ nhất trước. */
export async function listBookingReminders(db, bookingCode) {
  const { rows } = await db.query(
    `SELECT id, seq, email_status AS "emailStatus"
       FROM reminders
      WHERE booking_code = $1
      ORDER BY seq`,
    [bookingCode],
  );
  return rows;
}

/**
 * Tạo nhắc Đã lên lịch. id = r-<mã> cho nhắc đầu, r-<mã>-<n> cho các nhắc sau (C12).
 * @param {{bookingCode: string, seq: number, milestone: string, sendAt: Date, now: Date}} r
 */
export async function insertReminder(db, r) {
  const id = r.seq === 1 ? `r-${r.bookingCode}` : `r-${r.bookingCode}-${r.seq}`;
  await db.query(
    `INSERT INTO reminders (id, booking_code, seq, milestone, send_at, email_status, created_at)
     VALUES ($1, $2, $3, $4, $5, 'Đã lên lịch', $6)`,
    [id, r.bookingCode, r.seq, r.milestone, r.sendAt, r.now],
  );
}

/** Nhắc chưa gửi (Đã lên lịch / Gửi lỗi) theo giờ mới: sửa tại chỗ, về Đã lên lịch (C12, C13). */
export async function rescheduleReminder(db, id, milestone, sendAt) {
  await db.query(
    `UPDATE reminders
        SET milestone = $2, send_at = $3, email_status = 'Đã lên lịch', last_error = NULL
      WHERE id = $1`,
    [id, milestone, sendAt],
  );
}

/** Hủy booking: mọi nhắc bị xoá, nhắc chưa gửi không bao giờ được gửi (PO #3, R9). */
export async function deleteBookingReminders(db, bookingCode) {
  await db.query('DELETE FROM reminders WHERE booking_code = $1', [bookingCode]);
}

/** Nhắc lịch của các booking của một khách (quyền trong WHERE), sendAt sớm nhất trước. */
export async function listCustomerReminders(db, customerId) {
  const { rows } = await db.query(
    `SELECT r.id, r.booking_code AS "bookingCode", r.milestone, r.send_at AS "sendAt", r.channels,
            r.email_status AS "emailStatus"
       FROM reminders r
       JOIN bookings b ON b.code = r.booking_code
      WHERE b.customer_id = $1
      ORDER BY r.send_at, r.id`,
    [customerId],
  );
  return rows;
}

/**
 * Khoá một nhắc đến hạn (R9, C12): Đã lên lịch, send_at ≤ now, booking chưa hủy. FOR UPDATE SKIP LOCKED để hai lần chạy
 * song song không lấy cùng một nhắc. Trả kèm dữ liệu cho email, hoặc null khi hết nhắc đến hạn.
 */
export async function claimDueReminder(tx, now) {
  const { rows } = await tx.query(
    `SELECT r.id, r.booking_code AS "bookingCode", r.milestone,
            u.email, u.full_name AS "customerName",
            b.shoot_start AS "shootStart", b.shoot_end AS "shootEnd", rm.name AS "roomName"
       FROM reminders r
       JOIN bookings b ON b.code = r.booking_code
       JOIN users u ON u.id = b.customer_id
       JOIN rooms rm ON rm.id = b.room_id
      WHERE r.email_status = 'Đã lên lịch'
        AND r.send_at <= $1
        AND b.status <> 'Đã hủy'
      ORDER BY r.send_at, r.id
      LIMIT 1
        FOR UPDATE OF r SKIP LOCKED`,
    [now],
  );
  return rows[0] ?? null;
}

/** Email đã gửi đi: Đã gửi, mỗi nhắc đúng một lần (R9). */
export async function markReminderSent(tx, id, sentAt) {
  await tx.query(
    `UPDATE reminders SET email_status = 'Đã gửi', sent_at = $2, last_error = NULL WHERE id = $1`,
    [id, sentAt],
  );
}

/** Gửi không thành công: Gửi lỗi — trạng thái cuối, không tự gửi lại (C13). */
export async function markReminderFailed(tx, id, error) {
  await tx.query(
    `UPDATE reminders SET email_status = 'Gửi lỗi', last_error = $2 WHERE id = $1`,
    [id, String(error).slice(0, 500)],
  );
}
