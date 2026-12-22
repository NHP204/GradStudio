// Truy vấn đề xuất giờ (docs/api/05-proposals.md). Dữ liệu của request luôn là tham số $1, $2….
// Mọi hàm nhận `db` có db.query(text, params) — tx của transaction() khi ghi.
import { toProposal } from './conversations.js';

/**
 * Một đề xuất; customerId khác null → chỉ đề xuất trong hội thoại của khách đó (quyền nằm trong WHERE).
 * Khoá dòng đề xuất tới hết giao dịch.
 * @returns {Promise<(ReturnType<typeof toProposal> & {customerId: string}) | null>}
 */
export async function findProposalForUpdate(db, id, customerId) {
  const { rows } = await db.query(FIND_PROPOSAL_FOR_UPDATE, [id, customerId]);
  return rows[0] ? { ...toProposal(rows[0]), customerId: rows[0].customer_id } : null;
}

/** Đề xuất theo id (không khoá). */
export async function getProposal(db, id) {
  const { rows } = await db.query(GET_PROPOSAL_BY_ID, [id]);
  return rows[0] ? { ...toProposal(rows[0]), customerId: rows[0].customer_id } : null;
}

export async function proposalExists(db, id) {
  const { rows } = await db.query('SELECT 1 FROM proposals WHERE id = $1', [id]);
  return rows.length > 0;
}

/**
 * Đề xuất trước đó đang Chờ khách trả lời hoặc Đã đồng ý (chưa có booking) → Đã thay thế (B3, C5).
 * Đã từ chối giữ nguyên.
 */
export async function supersedeOpenProposals(db, conversationId) {
  await db.query(
    `UPDATE proposals
        SET status = 'Đã thay thế'
      WHERE conversation_id = $1
        AND status IN ('Chờ khách trả lời', 'Đã đồng ý')`,
    [conversationId],
  );
}

/**
 * @param {{id: string, number: number, conversationId: string, date: string, packageId: string, extras: string[],
 *          makeup: {start: string, end: string, staffId: string} | null,
 *          shoot: {start: string, end: string, staffId: string}, roomId: string, now: Date}} p
 */
export async function insertProposal(db, p) {
  await db.query(
    `INSERT INTO proposals (id, number, conversation_id, status, date, package_id, extras,
                            makeup_start, makeup_end, makeup_staff_id, shoot_start, shoot_end, shoot_staff_id, room_id, created_at)
     VALUES ($1, $2, $3, 'Chờ khách trả lời', $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
    [
      p.id,
      p.number,
      p.conversationId,
      p.date,
      p.packageId,
      p.extras,
      p.makeup?.start ?? null,
      p.makeup?.end ?? null,
      p.makeup?.staffId ?? null,
      p.shoot.start,
      p.shoot.end,
      p.shoot.staffId,
      p.roomId,
      p.now,
    ],
  );
}

/** Ghi câu trả lời của khách: Đã đồng ý hoặc Đã từ chối, kèm thời điểm. */
export async function answerProposal(db, id, status, now) {
  await db.query('UPDATE proposals SET status = $2, answered_at = $3 WHERE id = $1', [id, status, now]);
}

/** Đề xuất đã được dùng cho một booking chưa. */
export async function proposalUsedByBooking(db, id) {
  const { rows } = await db.query('SELECT code FROM bookings WHERE proposal_id = $1', [id]);
  return rows[0]?.code ?? null;
}

const FIND_PROPOSAL_FOR_UPDATE = `
  SELECT p.id AS p_id, p.conversation_id AS p_conversation_id, p.status AS p_status, p.date AS p_date,
         p.package_id AS p_package_id, pk.name AS p_package_name, p.extras AS p_extras,
         p.makeup_start AS p_makeup_start, p.makeup_end AS p_makeup_end, mu.id AS p_makeup_staff_id, mu.name AS p_makeup_staff_name,
         p.shoot_start AS p_shoot_start, p.shoot_end AS p_shoot_end, su.id AS p_shoot_staff_id, su.name AS p_shoot_staff_name,
         rm.id AS p_room_id, rm.name AS p_room_name, p.created_at AS p_created_at, p.answered_at AS p_answered_at,
         c.customer_id AS customer_id
    FROM proposals p
    JOIN conversations c ON c.id = p.conversation_id
    JOIN packages pk ON pk.id = p.package_id
    LEFT JOIN users mu ON mu.id = p.makeup_staff_id
    JOIN users su ON su.id = p.shoot_staff_id
    JOIN rooms rm ON rm.id = p.room_id
   WHERE p.id = $1 AND ($2::text IS NULL OR c.customer_id = $2)
     FOR UPDATE OF p`;

const GET_PROPOSAL_BY_ID = `
  SELECT p.id AS p_id, p.conversation_id AS p_conversation_id, p.status AS p_status, p.date AS p_date,
         p.package_id AS p_package_id, pk.name AS p_package_name, p.extras AS p_extras,
         p.makeup_start AS p_makeup_start, p.makeup_end AS p_makeup_end, mu.id AS p_makeup_staff_id, mu.name AS p_makeup_staff_name,
         p.shoot_start AS p_shoot_start, p.shoot_end AS p_shoot_end, su.id AS p_shoot_staff_id, su.name AS p_shoot_staff_name,
         rm.id AS p_room_id, rm.name AS p_room_name, p.created_at AS p_created_at, p.answered_at AS p_answered_at,
         c.customer_id AS customer_id
    FROM proposals p
    JOIN conversations c ON c.id = p.conversation_id
    JOIN packages pk ON pk.id = p.package_id
    LEFT JOIN users mu ON mu.id = p.makeup_staff_id
    JOIN users su ON su.id = p.shoot_staff_id
    JOIN rooms rm ON rm.id = p.room_id
   WHERE p.id = $1`;
