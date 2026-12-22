// Truy vấn cho lịch và kiểm tra trùng (docs/api/04-schedule.md). Dữ liệu của request luôn là tham số $1, $2….
// Mọi hàm nhận `db` có db.query(text, params) — { query } của pool.js hoặc tx của transaction().

/** Giờ mở cửa ngày thường và cuối tuần (một dòng settings). */
export async function getOpeningHours(db) {
  const { rows } = await db.query(
    `SELECT weekday_open, weekday_close, weekend_open, weekend_close
       FROM settings`,
    [],
  );
  const s = rows[0];
  return {
    weekday: { open: s.weekday_open, close: s.weekday_close },
    weekend: { open: s.weekend_open, close: s.weekend_close },
  };
}

/**
 * Mọi khung bận của một ngày: khung bận cố định (busy_blocks) và việc của booking Đã đặt lịch
 * (makeup: nhân viên makeup; chụp: thợ chụp và phòng). Booking khác Đã đặt lịch (Chờ cọc 30%, Đã hủy, Hoàn thành)
 * không giữ chỗ. ignoreBookingCode: bỏ qua booking đang được đổi giờ / kiểm lại.
 * @param {{query: Function}} db
 * @param {string} date 'YYYY-MM-DD'
 * @param {string | null} [ignoreBookingCode]
 * @returns {Promise<Array<{staffId: string|null, roomId: string|null, start: string, end: string, label: string, bookingId: string|null}>>}
 */
export async function listBusy(db, date, ignoreBookingCode = null) {
  const [blocks, bookings] = await Promise.all([
    db.query(
      `SELECT staff_id, room_id, start_time, end_time, label
         FROM busy_blocks
        WHERE date = $1
        ORDER BY start_time, id`,
      [date],
    ),
    db.query(
      `SELECT code, title, shoot_type, makeup_start, makeup_end, makeup_staff_id,
              shoot_start, shoot_end, shoot_staff_id, room_id
         FROM bookings
        WHERE date = $1
          AND status = 'Đã đặt lịch'
          AND ($2::text IS NULL OR code <> $2)
        ORDER BY shoot_start, code`,
      [date, ignoreBookingCode],
    ),
  ]);

  const busy = blocks.rows.map((b) => ({
    staffId: b.staff_id,
    roomId: b.room_id,
    start: b.start_time,
    end: b.end_time,
    label: b.label,
    bookingId: null,
  }));
  for (const b of bookings.rows) {
    const what = b.title ?? b.shoot_type;
    if (b.makeup_staff_id !== null) {
      busy.push({
        staffId: b.makeup_staff_id,
        roomId: null,
        start: b.makeup_start,
        end: b.makeup_end,
        label: `Makeup ${what} · ${b.code}`,
        bookingId: b.code,
      });
    }
    busy.push({
      staffId: b.shoot_staff_id,
      roomId: null,
      start: b.shoot_start,
      end: b.shoot_end,
      label: `Chụp ${what} · ${b.code}`,
      bookingId: b.code,
    });
    busy.push({
      staffId: null,
      roomId: b.room_id,
      start: b.shoot_start,
      end: b.shoot_end,
      label: b.code,
      bookingId: b.code,
    });
  }
  return busy;
}

/** Nhân viên theo thứ tự hiển thị, kèm kỹ năng. */
export async function listStaff(db) {
  const { rows } = await db.query(
    `SELECT st.user_id AS id, u.name, st.skill_id AS skill, sk.name AS skill_name
       FROM staff st
       JOIN users u ON u.id = st.user_id
       JOIN skills sk ON sk.id = st.skill_id
      ORDER BY st.position`,
    [],
  );
  return rows.map((r) => ({ id: r.id, name: r.name, skill: r.skill, skillName: r.skill_name }));
}

/** Phòng theo thứ tự hiển thị. */
export async function listRooms(db) {
  const { rows } = await db.query('SELECT id, name FROM rooms ORDER BY position', []);
  return rows;
}

/** Gói và thời lượng chụp; null nếu không có. */
export async function findPackage(db, packageId) {
  const { rows } = await db.query(
    'SELECT id, name, duration_minutes AS "durationMinutes" FROM packages WHERE id = $1',
    [packageId],
  );
  return rows[0] ?? null;
}

/**
 * Khoá lịch của một ngày tới hết giao dịch: các lần giữ chỗ / đổi giờ cùng ngày chạy lần lượt, nên hai booking
 * cọc song song cho cùng người/phòng không cùng được giữ chỗ (R4). Khoá tư vấn của PostgreSQL, tự nhả khi COMMIT/ROLLBACK.
 * @param {string} date 'YYYY-MM-DD'
 */
export async function lockScheduleDay(db, date) {
  await db.query("SELECT pg_advisory_xact_lock(hashtextextended('schedule:' || $1, 0))", [date]);
}
