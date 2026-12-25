// Đề xuất giờ trong chat và câu trả lời của khách (docs/api/05-proposals.md; PO PA#4 A2, A3, B3, C5; PO #4).
// - Đề xuất mới thay đề xuất cũ Chờ khách trả lời / Đã đồng ý (→ Đã thay thế); Đã từ chối giữ nguyên (B3).
// - Hội thoại đã có booking (kể cả Đã hủy) không nhận đề xuất mới (A2, C5).
// - Kiểm giờ mở cửa và trùng người/phòng bằng checkSlot của R1 (services/schedule.js).
// - Mọi thay đổi (đề xuất cũ, đề xuất mới, tin, trạng thái hội thoại) trong một transaction.
import { z } from 'zod';
import { transaction, nextCounter } from '../db/pool.js';
import { findConversation } from '../db/conversations.js';
import { bookingCodeOfConversation } from '../db/bookings.js';
import {
  answerProposal as saveAnswer,
  findProposalForUpdate,
  getProposal,
  insertProposal,
  proposalExists,
  supersedeOpenProposals,
} from '../db/proposals.js';
import { realNow } from '../config.js';
import { conflict, forbidden, notFound, validationError } from '../errors.js';
import { appendMessage } from './conversations.js';
import { checkSlot, parseSlot, windowsAt } from './schedule.js';

export const MESSAGES = Object.freeze({
  conversationNotFound: 'Không tìm thấy hội thoại.',
  proposalNotFound: 'Không tìm thấy đề xuất.',
  notOwner: 'Chỉ khách của hội thoại được trả lời đề xuất.',
  hasBooking: 'Hội thoại đã có booking, không gửi đề xuất mới được.',
  unavailable: 'Giờ đề xuất bị trùng lịch hoặc nằm ngoài giờ mở cửa.',
  replaced: 'Đề xuất này đã được thay bằng đề xuất mới.',
  answered: 'Đề xuất này đã được trả lời.',
});

const ANSWER_MESSAGE = 'Chọn đồng ý hoặc từ chối.';
const answerBody = z.object({ answer: z.enum(['accept', 'decline'], { error: ANSWER_MESSAGE }) });

/** Tên gọi trong câu chat: chữ cuối của họ tên khách ("Nguyễn Thùy Linh" → "Linh"). */
const callName = (fullName) => fullName.trim().split(/\s+/).pop();

/** Câu chat của đề xuất (05-proposals.md); không có makeup thì bỏ phần makeup. */
function proposalText(customerName, windows) {
  const makeup = windows.makeup ? `Makeup ${windows.makeup.start}–${windows.makeup.end}, chụp` : 'Chụp';
  return `${windows.shoot.start} còn lịch nha ${callName(customerName)}. ${makeup} ${windows.shoot.start}–${windows.shoot.end}. Bạn chốt giờ này không?`;
}

/**
 * POST /api/conversations/:id/proposals — chỉ Admin.
 * Thứ tự: 404 → 400 → 409 (đã có booking) → 409 (giờ mở cửa, trùng lịch).
 * @param {{id: string, role: string}} admin
 */
export async function createProposal(admin, conversationId, body) {
  return transaction(async (tx) => {
    const conversation = await findConversation(tx, conversationId, null, { forUpdate: true });
    if (!conversation) throw notFound(MESSAGES.conversationNotFound);

    const slot = await parseSlot(body, tx);

    if (await bookingCodeOfConversation(tx, conversation.id)) throw conflict(MESSAGES.hasBooking);

    const check = await checkSlot(slot, { db: tx });
    if (check.clash) throw conflict(MESSAGES.unavailable, { reasons: check.reasons, suggestions: check.suggestions });

    // B3, C5: đề xuất mới thay đề xuất đang chờ hoặc đã đồng ý.
    await supersedeOpenProposals(tx, conversation.id);

    const number = await nextCounter(tx, 'proposal');
    const id = `p-${number}`;
    const windows = windowsAt(slot, slot.shootStart);
    const now = realNow();
    await insertProposal(tx, {
      id,
      number,
      conversationId: conversation.id,
      date: slot.date,
      packageId: slot.pkg.id,
      extras: slot.extras,
      makeup: windows.makeup && {
        start: windows.makeup.start,
        end: windows.makeup.end,
        staffId: windows.makeup.staff.id,
      },
      shoot: { start: windows.shoot.start, end: windows.shoot.end, staffId: windows.shoot.staff.id },
      roomId: slot.room.id,
      now,
    });

    // PO #4, C5: tạo đề xuất đưa hội thoại về Đang tư vấn (từ Chưa trả lời hoặc Đã chốt lịch chưa có booking).
    const { message, conversation: ref } = await appendMessage(tx, conversation, admin, {
      type: 'proposal',
      text: proposalText(conversation.customer.name, windows),
      proposalId: id,
      now,
      status: 'Đang tư vấn',
    });
    return { proposal: message.proposal, message, conversation: ref };
  });
}

/**
 * POST /api/proposals/:id/answer — chỉ khách chủ hội thoại (quyền lọc trong WHERE).
 * Thứ tự: 404 → 403 (chủ) → 400 → 409.
 * @param {{id: string, role: string}} customer
 */
export async function answer(customer, proposalId, body) {
  return transaction(async (tx) => {
    const proposal = await findProposalForUpdate(tx, proposalId, customer.id);
    if (!proposal) {
      if (await proposalExists(tx, proposalId)) throw forbidden(MESSAGES.notOwner);
      throw notFound(MESSAGES.proposalNotFound);
    }

    const parsed = answerBody.safeParse(body ?? {});
    if (!parsed.success) throw validationError({ answer: ANSWER_MESSAGE });
    const accept = parsed.data.answer === 'accept';

    // B3: chỉ đề xuất mới nhất, đang Chờ khách trả lời, trả lời được.
    if (proposal.status === 'Đã thay thế') throw conflict(MESSAGES.replaced);
    if (proposal.status !== 'Chờ khách trả lời') throw conflict(MESSAGES.answered);

    const conversation = await findConversation(tx, proposal.conversationId, customer.id, { forUpdate: true });
    const now = realNow();
    await saveAnswer(tx, proposal.id, accept ? 'Đã đồng ý' : 'Đã từ chối', now);

    // accept → Đã chốt lịch; decline → giữ nguyên trạng thái (A3).
    const text = accept
      ? `Dạ em chốt lịch ${proposal.shootStart} ạ.`
      : `Dạ giờ ${proposal.shootStart} em chưa sắp xếp được ạ.`;
    const { message, conversation: ref } = await appendMessage(tx, conversation, customer, {
      type: 'text',
      text,
      now,
      status: accept ? 'Đã chốt lịch' : conversation.status,
    });
    const answered = { ...(await getProposal(tx, proposal.id)) };
    delete answered.customerId; // không trả customerId ra ngoài
    return { proposal: answered, message, conversation: ref };
  });
}
