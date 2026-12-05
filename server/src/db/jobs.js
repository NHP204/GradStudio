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

/**
 * Việc của một nhân viên (quyền trong WHERE: j.staff_id = $1), xếp theo mã booking rồi Makeup → Chụp ảnh → Chỉnh ảnh.
 * Ngày, giờ, nơi đọc từ booking (đổi giờ thì việc theo giờ mới — PO #5); Chỉnh ảnh không có lịch.
 */
export async function listStaffJobs(db, staffId) {
  const { rows } = await db.query(
    `SELECT j.id, j.booking_code, j.kind, j.status, j.note, b.date, b.makeup_start, b.makeup_end,
            b.shoot_start, b.shoot_end, rm.name AS room_name, b.customer_id, cu.full_name AS customer_name
       FROM jobs j
       JOIN bookings b ON b.code = j.booking_code
       JOIN rooms rm ON rm.id = b.room_id
       JOIN users cu ON cu.id = b.customer_id
      WHERE j.staff_id = $1
      ORDER BY b.number, array_position(ARRAY['Makeup', 'Chụp ảnh', 'Chỉnh ảnh'], j.kind)`,
    [staffId],
  );
  return rows.map(toJob);
}

/** Một việc theo id (đã cập nhật) — dạng job của 09-jobs.md. */
export async function getJob(db, id) {
  const { rows } = await db.query(
    `SELECT j.id, j.booking_code, j.kind, j.status, j.note, b.date, b.makeup_start, b.makeup_end,
            b.shoot_start, b.shoot_end, rm.name AS room_name, b.customer_id, cu.full_name AS customer_name
       FROM jobs j
       JOIN bookings b ON b.code = j.booking_code
       JOIN rooms rm ON rm.id = b.room_id
       JOIN users cu ON cu.id = b.customer_id
      WHERE j.id = $1`,
    [id],
  );
  return rows[0] ? toJob(rows[0]) : null;
}

/** Mã booking của một việc; null nếu không có việc đó. */
export async function bookingCodeOfJob(db, id) {
  const { rows } = await db.query('SELECT booking_code FROM jobs WHERE id = $1', [id]);
  return rows[0]?.booking_code ?? null;
}

/** Khoá việc của chính nhân viên đó (quyền trong WHERE); null nếu việc giao cho người khác. */
export async function lockStaffJob(db, id, staffId) {
  const { rows } = await db.query(
    'SELECT id, booking_code AS "bookingCode", kind, status FROM jobs WHERE id = $1 AND staff_id = $2 FOR UPDATE',
    [id, staffId],
  );
  return rows[0] ?? null;
}

/** Đổi trạng thái việc; không đụng tới booking (PO #2). */
export async function setJobStatus(db, id, status, now) {
  await db.query('UPDATE jobs SET status = $2, updated_at = $3 WHERE id = $1', [id, status, now]);
}

function toJob(r) {
  const scheduled = r.kind !== 'Chỉnh ảnh';
  const makeup = r.kind === 'Makeup';
  return {
    id: r.id,
    bookingCode: r.booking_code,
    kind: r.kind,
    date: scheduled ? r.date : null,
    start: scheduled ? (makeup ? r.makeup_start : r.shoot_start) : null,
    end: scheduled ? (makeup ? r.makeup_end : r.shoot_end) : null,
    place: scheduled ? (makeup ? 'Phòng makeup' : r.room_name) : null,
    customer: { id: r.customer_id, name: r.customer_name },
    note: r.note,
    status: r.status,
  };
}
