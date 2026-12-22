// Truy vấn hội thoại, tin nhắn, yêu cầu đặt chụp (docs/api/03-conversations.md).
// Mọi hàm nhận `db` có db.query(text, params) — { query } của pool.js hoặc tx của transaction().
// Dữ liệu của request luôn là tham số $1, $2…; quyền của khách nằm trong WHERE (customer_id = $n).
import { toStudioIso } from '../time.js';

// ------------------------------------------------------------------ đọc

/**
 * Danh sách hội thoại, mới nhất trước. customerId = null → mọi hội thoại (Admin).
 * @param {{query: Function}} db
 * @param {string | null} customerId
 */
export async function listSummaries(db, customerId) {
  const { rows } = await db.query(
    `SELECT c.id, c.status, c.updated_at,
            cu.id AS customer_id, cu.full_name AS customer_name, cu.note AS customer_note,
            b.code AS booking_id,
            m.id AS last_id, m.type AS last_type, m.text AS last_text, m.sent_at AS last_sent_at,
            s.id AS sender_id, s.full_name AS sender_name, s.role AS sender_role
       FROM conversations c
       JOIN users cu ON cu.id = c.customer_id
       LEFT JOIN bookings b ON b.conversation_id = c.id
       JOIN LATERAL (
              SELECT id, type, text, sent_at, sender_id
                FROM messages
               WHERE conversation_id = c.id
               ORDER BY seq DESC
               LIMIT 1
            ) m ON true
       JOIN users s ON s.id = m.sender_id
      WHERE ($1::text IS NULL OR c.customer_id = $1)
      ORDER BY c.updated_at DESC, c.id`,
    [customerId],
  );
  return rows.map((r) => ({
    id: r.id,
    customer: { id: r.customer_id, name: r.customer_name, note: r.customer_note },
    status: r.status,
    bookingId: r.booking_id,
    lastMessage: {
      id: r.last_id,
      type: r.last_type,
      from: { id: r.sender_id, name: r.sender_name, role: r.sender_role },
      text: r.last_text,
      sentAt: toStudioIso(r.last_sent_at),
    },
    updatedAt: toStudioIso(r.updated_at),
  }));
}

/**
 * Một hội thoại mà người gọi được xem: customerId = null → không giới hạn (Admin); khác null → chỉ của khách đó.
 * Trả null khi không có hoặc không thuộc khách; dùng conversationExists để phân biệt 404 với 403.
 * @param {{query: Function}} db
 * @param {string} id
 * @param {string | null} customerId
 * @param {{forUpdate?: boolean}} [options] khoá dòng hội thoại tới hết giao dịch (gửi tin)
 */
export async function findConversation(db, id, customerId, { forUpdate = false } = {}) {
  const { rows } = await db.query(forUpdate ? FIND_CONVERSATION_FOR_UPDATE : FIND_CONVERSATION, [id, customerId]);
  return rows[0] ? toConversationRow(rows[0]) : null;
}

const FIND_CONVERSATION = `
  SELECT c.id, c.customer_id, c.status, c.message_seq, c.updated_at,
         cu.full_name AS customer_name, cu.note AS customer_note,
         (SELECT b.code FROM bookings b WHERE b.conversation_id = c.id) AS booking_id
    FROM conversations c
    JOIN users cu ON cu.id = c.customer_id
   WHERE c.id = $1 AND ($2::text IS NULL OR c.customer_id = $2)`;

const FIND_CONVERSATION_FOR_UPDATE = `
  SELECT c.id, c.customer_id, c.status, c.message_seq, c.updated_at,
         cu.full_name AS customer_name, cu.note AS customer_note,
         (SELECT b.code FROM bookings b WHERE b.conversation_id = c.id) AS booking_id
    FROM conversations c
    JOIN users cu ON cu.id = c.customer_id
   WHERE c.id = $1 AND ($2::text IS NULL OR c.customer_id = $2)
     FOR UPDATE OF c`;

/** @param {{query: Function}} db @param {string} id */
export async function conversationExists(db, id) {
  const { rows } = await db.query('SELECT 1 FROM conversations WHERE id = $1', [id]);
  return rows.length > 0;
}

/**
 * Hội thoại của khách chưa Hoàn thành, mới nhất trước; withoutBooking → chỉ hội thoại chưa có booking (kể cả Đã hủy).
 * Khoá dòng tìm được tới hết giao dịch.
 * @param {{query: Function}} db
 * @param {string} customerId
 * @param {{withoutBooking: boolean}} options
 */
export async function findOpenConversation(db, customerId, { withoutBooking }) {
  const { rows } = await db.query(
    `SELECT c.id, c.customer_id, c.status, c.message_seq, c.updated_at,
            cu.full_name AS customer_name, cu.note AS customer_note,
            (SELECT b.code FROM bookings b WHERE b.conversation_id = c.id) AS booking_id
       FROM conversations c
       JOIN users cu ON cu.id = c.customer_id
      WHERE c.customer_id = $1
        AND c.status <> 'Hoàn thành'
        AND (NOT $2::boolean OR NOT EXISTS (SELECT 1 FROM bookings b WHERE b.conversation_id = c.id))
      ORDER BY c.updated_at DESC, c.id
      LIMIT 1
      FOR UPDATE OF c`,
    [customerId, withoutBooking],
  );
  return rows[0] ? toConversationRow(rows[0]) : null;
}

function toConversationRow(r) {
  return {
    id: r.id,
    customerId: r.customer_id,
    customer: { id: r.customer_id, name: r.customer_name, note: r.customer_note },
    status: r.status,
    messageSeq: r.message_seq,
    bookingId: r.booking_id,
    updatedAt: r.updated_at,
  };
}

/**
 * Mọi tin của hội thoại, cũ nhất trước, kèm yêu cầu đặt chụp hoặc đề xuất giờ.
 * @param {{query: Function}} db
 * @param {string} conversationId
 */
export async function listMessages(db, conversationId) {
  const { rows } = await db.query(LIST_MESSAGES, [conversationId]);
  return rows.map(toMessage);
}

/** @param {{query: Function}} db @param {string} messageId */
export async function getMessage(db, messageId) {
  const { rows } = await db.query(GET_MESSAGE, [messageId]);
  return toMessage(rows[0]);
}

const LIST_MESSAGES = `
  SELECT m.id, m.type, m.text, m.sent_at,
         s.id AS sender_id, s.full_name AS sender_name, s.role AS sender_role,
         r.id AS r_id, r.shoot_type AS r_shoot_type, r.package_id AS r_package_id, r.package_name AS r_package_name,
         r.date AS r_date, r.shoot_start AS r_shoot_start, r.makeup_start AS r_makeup_start, r.extras AS r_extras, r.note AS r_note,
         p.id AS p_id, p.conversation_id AS p_conversation_id, p.status AS p_status, p.date AS p_date,
         p.package_id AS p_package_id, pk.name AS p_package_name, p.extras AS p_extras,
         p.makeup_start AS p_makeup_start, p.makeup_end AS p_makeup_end, mu.id AS p_makeup_staff_id, mu.name AS p_makeup_staff_name,
         p.shoot_start AS p_shoot_start, p.shoot_end AS p_shoot_end, su.id AS p_shoot_staff_id, su.name AS p_shoot_staff_name,
         rm.id AS p_room_id, rm.name AS p_room_name, p.created_at AS p_created_at, p.answered_at AS p_answered_at
    FROM messages m
    JOIN users s ON s.id = m.sender_id
    LEFT JOIN booking_requests r ON r.id = m.request_id
    LEFT JOIN proposals p ON p.id = m.proposal_id
    LEFT JOIN packages pk ON pk.id = p.package_id
    LEFT JOIN users mu ON mu.id = p.makeup_staff_id
    LEFT JOIN users su ON su.id = p.shoot_staff_id
    LEFT JOIN rooms rm ON rm.id = p.room_id
   WHERE m.conversation_id = $1
   ORDER BY m.seq`;

const GET_MESSAGE = `
  SELECT m.id, m.type, m.text, m.sent_at,
         s.id AS sender_id, s.full_name AS sender_name, s.role AS sender_role,
         r.id AS r_id, r.shoot_type AS r_shoot_type, r.package_id AS r_package_id, r.package_name AS r_package_name,
         r.date AS r_date, r.shoot_start AS r_shoot_start, r.makeup_start AS r_makeup_start, r.extras AS r_extras, r.note AS r_note,
         p.id AS p_id, p.conversation_id AS p_conversation_id, p.status AS p_status, p.date AS p_date,
         p.package_id AS p_package_id, pk.name AS p_package_name, p.extras AS p_extras,
         p.makeup_start AS p_makeup_start, p.makeup_end AS p_makeup_end, mu.id AS p_makeup_staff_id, mu.name AS p_makeup_staff_name,
         p.shoot_start AS p_shoot_start, p.shoot_end AS p_shoot_end, su.id AS p_shoot_staff_id, su.name AS p_shoot_staff_name,
         rm.id AS p_room_id, rm.name AS p_room_name, p.created_at AS p_created_at, p.answered_at AS p_answered_at
    FROM messages m
    JOIN users s ON s.id = m.sender_id
    LEFT JOIN booking_requests r ON r.id = m.request_id
    LEFT JOIN proposals p ON p.id = m.proposal_id
    LEFT JOIN packages pk ON pk.id = p.package_id
    LEFT JOIN users mu ON mu.id = p.makeup_staff_id
    LEFT JOIN users su ON su.id = p.shoot_staff_id
    LEFT JOIN rooms rm ON rm.id = p.room_id
   WHERE m.id = $1`;

function toMessage(r) {
  return {
    id: r.id,
    type: r.type,
    from: { id: r.sender_id, name: r.sender_name, role: r.sender_role },
    text: r.text,
    sentAt: toStudioIso(r.sent_at),
    request:
      r.r_id === null
        ? null
        : {
            id: r.r_id,
            shootType: r.r_shoot_type,
            packageId: r.r_package_id,
            packageName: r.r_package_name,
            date: r.r_date,
            shootStart: r.r_shoot_start,
            makeupStart: r.r_makeup_start,
            extras: r.r_extras,
            note: r.r_note,
          },
    proposal: r.p_id === null ? null : toProposal(r),
  };
}

/** Đối tượng proposal (05-proposals.md) từ một dòng có các cột p_… như LIST_MESSAGES. */
export function toProposal(r) {
  return {
    id: r.p_id,
    conversationId: r.p_conversation_id,
    status: r.p_status,
    date: r.p_date,
    shootStart: r.p_shoot_start,
    packageId: r.p_package_id,
    packageName: r.p_package_name,
    extras: r.p_extras,
    makeup:
      r.p_makeup_start === null
        ? null
        : {
            start: r.p_makeup_start,
            end: r.p_makeup_end,
            staff: { id: r.p_makeup_staff_id, name: r.p_makeup_staff_name },
          },
    shoot: {
      start: r.p_shoot_start,
      end: r.p_shoot_end,
      staff: { id: r.p_shoot_staff_id, name: r.p_shoot_staff_name },
      room: { id: r.p_room_id, name: r.p_room_name },
    },
    createdAt: toStudioIso(r.p_created_at),
    answeredAt: toStudioIso(r.p_answered_at),
  };
}

// ------------------------------------------------------------------ ghi (trong transaction)

/**
 * Mở hội thoại mới, Chưa trả lời, chưa có tin. id = c-<số của bộ đếm 'conversation'>.
 * @param {{query: Function}} db
 * @param {{id: string, customerId: string, now: Date}} values
 */
export async function insertConversation(db, { id, customerId, now }) {
  await db.query(
    `INSERT INTO conversations (id, customer_id, status, message_seq, created_at, updated_at)
     VALUES ($1, $2, 'Chưa trả lời', 0, $3, $3)`,
    [id, customerId, now],
  );
}

/**
 * Thêm một tin vào hội thoại đã khoá, cập nhật message_seq, updated_at và trạng thái trong cùng giao dịch.
 * @param {{query: Function}} db
 * @param {{conversationId: string, seq: number, messageId: string, type: 'text'|'request'|'proposal',
 *          senderId: string, text: string, now: Date, requestId?: string|null, proposalId?: string|null,
 *          status: string}} values
 */
export async function insertMessage(db, values) {
  await db.query(
    `INSERT INTO messages (id, conversation_id, seq, type, sender_id, text, sent_at, request_id, proposal_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      values.messageId,
      values.conversationId,
      values.seq,
      values.type,
      values.senderId,
      values.text,
      values.now,
      values.requestId ?? null,
      values.proposalId ?? null,
    ],
  );
  const { rows } = await db.query(
    `UPDATE conversations
        SET message_seq = $2, updated_at = $3, status = $4
      WHERE id = $1
  RETURNING id, status, updated_at`,
    [values.conversationId, values.seq, values.now, values.status],
  );
  return { id: rows[0].id, status: rows[0].status, updatedAt: toStudioIso(rows[0].updated_at) };
}

/**
 * @param {{query: Function}} db
 * @param {{id: string, number: number, customerId: string, conversationId: string, shootType: string,
 *          packageId: string, packageName: string, date: string, shootStart: string, makeupStart: string|null,
 *          extras: string[], note: string, now: Date}} r
 */
export async function insertBookingRequest(db, r) {
  await db.query(
    `INSERT INTO booking_requests (id, number, customer_id, conversation_id, shoot_type, package_id, package_name,
                                   date, shoot_start, makeup_start, extras, note, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [
      r.id,
      r.number,
      r.customerId,
      r.conversationId,
      r.shootType,
      r.packageId,
      r.packageName,
      r.date,
      r.shootStart,
      r.makeupStart,
      r.extras,
      r.note,
      r.now,
    ],
  );
}

/**
 * Gói và các loại chụp của dịch vụ chứa nó; null nếu không có trong catalogue.
 * @param {{query: Function}} db
 * @param {string} packageId
 */
export async function findPackageWithShootTypes(db, packageId) {
  const { rows } = await db.query(
    `SELECT p.id, p.name, s.shoot_types AS "shootTypes"
       FROM packages p
       JOIN services s ON s.id = p.service_id
      WHERE p.id = $1`,
    [packageId],
  );
  return rows[0] ?? null;
}

/**
 * Khoá dòng người dùng: các lần chọn/mở hội thoại của cùng một khách chạy lần lượt (không mở trùng hai hội thoại).
 * @param {{query: Function}} db
 * @param {string} userId
 */
export async function lockCustomer(db, userId) {
  await db.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [userId]);
}
