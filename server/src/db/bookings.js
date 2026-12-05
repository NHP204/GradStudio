// Truy vấn booking (docs/api/06-bookings.md). Dữ liệu của request luôn là tham số $1, $2….
// Mọi hàm nhận `db` có db.query(text, params) — { query } của pool.js hoặc tx của transaction().

const PAID = 'Đã thanh toán';

/** Đối tượng booking (06-bookings.md) theo mã; null nếu không có. */
export async function getBooking(db, code) {
  const { rows } = await db.query(GET_BOOKING, [code]);
  return rows[0] ? toBooking(rows[0]) : null;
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
    [b.code, b.number, b.customerId, b.conversationId, b.proposalId, b.packageId, b.shootType, b.date,
      b.makeup?.start ?? null, b.makeup?.end ?? null, b.makeup?.staffId ?? null,
      b.shoot.start, b.shoot.end, b.shoot.staffId, b.roomId, b.editStaffId,
      b.price, b.deposit, b.remainder, b.now],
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
    package: { id: r.package_id, name: r.package_name, durationMinutes: r.duration_minutes, editedPhotos: r.edited_photos },
    shootType: r.shoot_type,
    extras: r.extras,
    date: r.date,
    makeup: r.makeup_staff_id === null ? null : {
      start: r.makeup_start, end: r.makeup_end, staff: { id: r.makeup_staff_id, name: r.makeup_staff_name },
    },
    shoot: {
      start: r.shoot_start, end: r.shoot_end,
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

// Dịch vụ thêm theo thứ tự hiển thị của catalogue (extras.position).
const GET_BOOKING = `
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
   WHERE b.code = $1`;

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
