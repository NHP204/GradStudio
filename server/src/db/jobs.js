// Truy vấn việc được giao (docs/api/09-jobs.md). Dữ liệu của request luôn là tham số $1, $2….

/**
 * Tạo một việc Chưa bắt đầu. id = j-<số booking>-makeup|shoot|edit (README mục 5).
 * @param {{id: string, bookingCode: string, kind: 'Makeup'|'Chụp ảnh'|'Chỉnh ảnh', staffId: string, note: string, now: Date}} j
 */
export async function insertJob(db, j) {
  await db.query(
    `INSERT INTO jobs (id, booking_code, kind, staff_id, status, note, created_at, updated_at)
     VALUES ($1, $2, $3, $4, 'Chưa bắt đầu', $5, $6, $6)
     ON CONFLICT (id) DO NOTHING`,
    [j.id, j.bookingCode, j.kind, j.staffId, j.note, j.now],
  );
}

/** Đổi người của một loại việc của booking (đổi giờ có đổi người — PO #5); giữ ghi chú và trạng thái. */
export async function reassignJob(db, bookingCode, kind, staffId, now) {
  await db.query(
    `UPDATE jobs SET staff_id = $3, updated_at = $4
      WHERE booking_code = $1 AND kind = $2 AND staff_id <> $3`,
    [bookingCode, kind, staffId, now],
  );
}

/** Hủy booking (C8): việc vẫn hiện, ghi chú bắt đầu bằng "Booking đã hủy — ", trạng thái giữ nguyên. */
export async function markJobsCancelled(db, bookingCode, now) {
  await db.query(
    `UPDATE jobs
        SET note = 'Booking đã hủy — ' || note, updated_at = $2
      WHERE booking_code = $1 AND note NOT LIKE 'Booking đã hủy — %'`,
    [bookingCode, now],
  );
}
