// Truy vấn booking (docs/api/06-bookings.md). Dữ liệu của request luôn là tham số $1, $2….
// Mọi hàm nhận `db` có db.query(text, params) — { query } của pool.js hoặc tx của transaction().

const PAID = 'Đã thanh toán';

/** Đối tượng booking (06-bookings.md) theo mã, không lọc quyền; null nếu không có. */
export async function getBooking(db, code) {
  const { rows } = await db.query(SELECT_BOOKINGS, [code, null, null]);
  return rows[0] ? toBooking(rows[0]) : null;
}

/**
 * Booking theo mã mà người xem được thấy — quyền nằm trong WHERE:
 * khách → b.customer_id = id; nhân viên → được giao makeup/chụp hoặc có một việc của booking (C11);
 * viewer = null → không lọc (Admin). null nếu không có hoặc không được xem.
 * @param {{id: string, role: 'customer'|'staff'} | null} viewer
 */
export async function findVisibleBooking(db, code, viewer) {
  const { rows } = await db.query(SELECT_BOOKINGS, [code, viewer?.id ?? null, viewer?.role ?? null]);
  return rows[0] ? toBooking(rows[0]) : null;
}

/** Danh sách booking mã tăng dần; viewer như findVisibleBooking. */
export async function listVisibleBookings(db, viewer) {
  const { rows } = await db.query(SELECT_BOOKINGS, [null, viewer?.id ?? null, viewer?.role ?? null]);
  return rows.map(toBooking);
}

export async function bookingExists(db, code) {
  const { rows } = await db.query('SELECT 1 FROM bookings WHERE code = $1', [code]);
  return rows.length > 0;
}

/**
 * Khoá dòng booking tới hết giao dịch (đổi giờ, hủy, cọc); trả các cột cần cho luật nghiệp vụ.
 * customerId khác null → chỉ booking của khách đó (quyền nằm trong WHERE).
 * @returns {Promise<object | null>}
 */
export async function lockBooking(db, code, customerId = null) {
  const { rows } = await db.query(
    `SELECT b.code, b.number, b.status, b.customer_id AS "customerId", b.package_id AS "packageId",
            b.shoot_type AS "shootType", b.date, b.makeup_staff_id AS "makeupStaffId",
            b.shoot_staff_id AS "shootStaffId", b.edit_staff_id AS "editStaffId", b.room_id AS "roomId",
            b.deposit, b.remainder, b.deposit_status AS "depositStatus", b.remainder_status AS "remainderStatus",
            b.final_link AS "finalLink",
            ARRAY(SELECT be.extra_id
                    FROM booking_extras be
                    JOIN extras e ON e.id = be.extra_id
                   WHERE be.booking_code = b.code
                   ORDER BY e.position) AS extras
       FROM bookings b
      WHERE b.code = $1 AND ($2::text IS NULL OR b.customer_id = $2)
        FOR UPDATE OF b`,
    [code, customerId],
  );
  return rows[0] ?? null;
}

/** Đổi ngày, giờ, người, phòng của booking (không đổi trạng thái, gói, giá — PO #5, C7). */
export async function updateBookingSlot(db, code, s) {
  await db.query(
    `UPDATE bookings
        SET date = $2, makeup_start = $3, makeup_end = $4, makeup_staff_id = $5,
            shoot_start = $6, shoot_end = $7, shoot_staff_id = $8, room_id = $9
      WHERE code = $1`,
    [
      code,
      s.date,
      s.makeup?.start ?? null,
      s.makeup?.end ?? null,
      s.makeup?.staffId ?? null,
      s.shoot.start,
      s.shoot.end,
      s.shoot.staffId,
      s.roomId,
    ],
  );
}

/** Đặt trạng thái booking (chỉ gọi từ luật: hủy, giữ chỗ, nhận ảnh). */
export async function setBookingStatus(db, code, status) {
  await db.query('UPDATE bookings SET status = $2 WHERE code = $1', [code, status]);
}

/**
 * Lần thanh toán Chờ thanh toán còn hạn của booking (C2, C3); null nếu không có.
 * @param {Date} now đồng hồ thật
 */
export async function pendingPaymentUntil(db, code, now) {
  const { rows } = await db.query(
    `SELECT expires_at
       FROM payments
      WHERE booking_code = $1 AND status = 'Chờ thanh toán' AND expires_at > $2
      ORDER BY expires_at DESC
      LIMIT 1`,
    [code, now],
  );
  return rows[0]?.expires_at ?? null;
}

/** Trạng thái việc chụp ảnh của booking; null nếu chưa có việc (booking Chờ cọc 30%). */
export async function shootJobStatus(db, code) {
  const { rows } = await db.query("SELECT status FROM jobs WHERE booking_code = $1 AND kind = 'Chụp ảnh'", [code]);
  return rows[0]?.status ?? null;
}

/** Booking của hội thoại (mỗi hội thoại tối đa một, kể cả Đã hủy — A2); null nếu chưa có. */
export async function bookingCodeOfConversation(db, conversationId) {
  const { rows } = await db.query('SELECT code FROM bookings WHERE conversation_id = $1', [conversationId]);
  return rows[0]?.code ?? null;
}

/**
 * Tạo booking Chờ cọc 30% cùng các dịch vụ thêm (trong transaction của người gọi).
 * @param {{code: string, number: number, customerId: string, conversationId: string, proposalId: string,
 *          packageId: string, shootType: string, date: string,
 *          makeup: {start: string, end: string, staffId: string} | null,
 *          shoot: {start: string, end: string, staffId: string}, roomId: string, editStaffId: string,
 *          price: number, deposit: number, remainder: number, extras: string[], now: Date}} b
 */
export async function insertBooking(db, b) {
  await db.query(
    `INSERT INTO bookings (code, number, status, customer_id, conversation_id, proposal_id, package_id, shoot_type, title, date,
                           makeup_start, makeup_end, makeup_staff_id, shoot_start, shoot_end, shoot_staff_id, room_id,
                           edit_staff_id, price, deposit, remainder, created_at)
     VALUES ($1, $2, 'Chờ cọc 30%', $3, $4, $5, $6, $7, NULL, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)`,
    [
      b.code,
      b.number,
      b.customerId,
      b.conversationId,
      b.proposalId,
      b.packageId,
      b.shootType,
      b.date,
      b.makeup?.start ?? null,
      b.makeup?.end ?? null,
      b.makeup?.staffId ?? null,
      b.shoot.start,
      b.shoot.end,
      b.shoot.staffId,
      b.roomId,
      b.editStaffId,
      b.price,
      b.deposit,
      b.remainder,
      b.now,
    ],
  );
  for (const extraId of b.extras) {
    await db.query('INSERT INTO booking_extras (booking_code, extra_id) VALUES ($1, $2)', [b.code, extraId]);
  }
}

function toBooking(r) {
  const paid = (r.deposit_status === PAID ? r.deposit : 0) + (r.remainder_status === PAID ? r.remainder : 0);
  return {
    code: r.code,
    status: r.status,
    customer: { id: r.customer_id, name: r.customer_name },
    conversationId: r.conversation_id,
    package: {
      id: r.package_id,
      name: r.package_name,
      durationMinutes: r.duration_minutes,
      editedPhotos: r.edited_photos,
    },
    shootType: r.shoot_type,
    extras: r.extras,
    date: r.date,
    makeup:
      r.makeup_staff_id === null
        ? null
        : {
            start: r.makeup_start,
            end: r.makeup_end,
            staff: { id: r.makeup_staff_id, name: r.makeup_staff_name },
          },
    shoot: {
      start: r.shoot_start,
      end: r.shoot_end,
      staff: { id: r.shoot_staff_id, name: r.shoot_staff_name },
      room: { id: r.room_id, name: r.room_name },
    },
    price: r.price,
    deposit: r.deposit,
    remainder: r.remainder,
    paid,
    payments: {
      deposit: { amount: r.deposit, status: r.deposit_status },
      remainder: { amount: r.remainder, status: r.remainder_status },
    },
    finalLink: r.final_link,
  };
}

// Một câu cho danh sách, chi tiết và kiểm quyền: $1 mã (null = mọi booking), $2 id người xem (null = không lọc),
// $3 vai trò người xem. Dịch vụ thêm theo thứ tự hiển thị của catalogue (extras.position).
const SELECT_BOOKINGS = `
  SELECT b.code, b.status, b.customer_id, cu.full_name AS customer_name, b.conversation_id,
         b.package_id, pk.name AS package_name, pk.duration_minutes, pk.edited_photos,
         b.shoot_type, b.date,
         ARRAY(SELECT be.extra_id
                 FROM booking_extras be
                 JOIN extras e ON e.id = be.extra_id
                WHERE be.booking_code = b.code
                ORDER BY e.position) AS extras,
         b.makeup_start, b.makeup_end, b.makeup_staff_id, mu.name AS makeup_staff_name,
         b.shoot_start, b.shoot_end, b.shoot_staff_id, su.name AS shoot_staff_name,
         b.room_id, rm.name AS room_name,
         b.price, b.deposit, b.remainder, b.deposit_status, b.remainder_status, b.final_link
    FROM bookings b
    JOIN users cu ON cu.id = b.customer_id
    JOIN packages pk ON pk.id = b.package_id
    LEFT JOIN users mu ON mu.id = b.makeup_staff_id
    JOIN users su ON su.id = b.shoot_staff_id
    JOIN rooms rm ON rm.id = b.room_id
   WHERE ($1::text IS NULL OR b.code = $1)
     AND ($2::text IS NULL
          OR ($3::text = 'customer' AND b.customer_id = $2)
          OR ($3::text = 'staff' AND (b.makeup_staff_id = $2 OR b.shoot_staff_id = $2
                                      OR EXISTS (SELECT 1 FROM jobs j WHERE j.booking_code = b.code AND j.staff_id = $2))))
   ORDER BY b.number`;

/** Gói kèm giá, thời lượng và các loại chụp của dịch vụ chứa nó; null nếu không có. */
export async function findPackageForBooking(db, packageId) {
  const { rows } = await db.query(
    `SELECT p.id, p.name, p.price, p.duration_minutes AS "durationMinutes", s.shoot_types AS "shootTypes"
       FROM packages p
       JOIN services s ON s.id = p.service_id
      WHERE p.id = $1`,
    [packageId],
  );
  return rows[0] ?? null;
}
