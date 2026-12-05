// Luật của hội thoại và tin nhắn (docs/api/03-conversations.md; PO PA#3 số 4, 6; PO PA#4 A5, B2, C6).
// - Tin của khách nối vào đâu: bảng "Tin của khách được nối vào đâu" (Quy tắc chung).
// - Trạng thái tự chuyển trong cùng giao dịch với tin: Admin gửi tin đầu vào hội thoại Chưa trả lời → Đang tư vấn.
// - Mã theo README mục 5: tin m-<x>-<n> (conversations.message_seq), yêu cầu br-<n>, hội thoại mới c-<n> (bảng counters).
// Vai trò và id người gọi chỉ lấy từ req.user (token đã kiểm), không bao giờ từ body.
import { z } from 'zod';
import { query, transaction, nextCounter } from '../db/pool.js';
import {
  listSummaries, findConversation, conversationExists, findOpenConversation, listMessages, getMessage,
  insertConversation, insertMessage, insertBookingRequest, findPackageWithShootTypes, lockCustomer,
} from '../db/conversations.js';
import { realNow } from '../config.js';
import { toStudioIso } from '../time.js';
import { conflict, forbidden, notFound, validationError } from '../errors.js';
import { zodFields } from '../middleware/error.js';

const db = { query };

export const MESSAGES = Object.freeze({
  notFound: 'Không tìm thấy hội thoại.',
  notOwner: 'Bạn không có quyền xem hội thoại này.',
  completed: 'Hội thoại đã hoàn thành — gửi tin mới sẽ mở hội thoại mới.',
  adminUsesConversation: 'Chỉ khách gửi tin từ trang dịch vụ. Admin nhắn trong từng hội thoại.',
});

const COMPLETED = 'Hoàn thành';

// ------------------------------------------------------------------ kiểm dữ liệu vào

const TEXT_MESSAGE = 'Vui lòng nhập tin nhắn (1–1000 ký tự).';
const textBody = z.object({
  text: z.string({ error: TEXT_MESSAGE }).trim().min(1, TEXT_MESSAGE).max(1000, TEXT_MESSAGE),
});

const HHMM = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
const PRICE_FIELDS = ['price', 'deposit', 'remainder', 'paid'];
const EXTRAS = ['makeup', 'costume'];

function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const bookingRequestBody = z.object({
  shootType: z.string({ error: 'Chọn loại chụp.' }).trim().min(1, 'Chọn loại chụp.'),
  packageId: z.string({ error: 'Chọn một gói có trong catalogue.' }).min(1, 'Chọn một gói có trong catalogue.'),
  date: z.string({ error: 'Vui lòng chọn ngày chụp.' }).refine(isCalendarDate, 'Vui lòng chọn ngày chụp.'),
  shootStart: z.string({ error: 'Chọn giờ chụp dạng HH:MM.' }).regex(HHMM, 'Chọn giờ chụp dạng HH:MM.'),
  extras: z
    .array(z.enum(EXTRAS), { error: 'Dịch vụ thêm chỉ gồm makeup và costume, không lặp.' })
    .refine((list) => new Set(list).size === list.length, 'Dịch vụ thêm chỉ gồm makeup và costume, không lặp.')
    .default([]),
  note: z.string({ error: 'Ghi chú phải là chuỗi, tối đa 500 ký tự.' }).max(500, 'Ghi chú tối đa 500 ký tự.').default(''),
});

/** Body đã kiểm; lỗi → 400 với đủ các trường sai (kể cả trường giá). */
async function parseBookingRequest(body) {
  const raw = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const parsed = bookingRequestBody.safeParse(raw);
  const fields = parsed.success ? {} : zodFields(parsed.error);
  // Mỗi trường giữ một thông báo; lỗi "mảng"/"phần tử" của extras gộp về khoá extras.
  for (const key of Object.keys(fields)) {
    if (key.startsWith('extras.')) {
      fields.extras ??= 'Dịch vụ thêm chỉ gồm makeup và costume, không lặp.';
      delete fields[key];
    }
  }

  // README mục 3, Trường giá: giá do máy chủ tính theo gói.
  for (const key of PRICE_FIELDS) {
    if (Object.hasOwn(raw, key)) fields[key] = 'Giá do hệ thống tính theo gói.';
  }

  let pkg = null;
  if (!fields.packageId && typeof raw.packageId === 'string') {
    pkg = await findPackageWithShootTypes(db, raw.packageId);
    if (!pkg) fields.packageId = 'Chọn một gói có trong catalogue.';
  }
  // Báo cùng lúc với các trường sai khác: chỉ cần shootType là chuỗi hợp lệ và gói có trong catalogue.
  if (pkg && !fields.shootType && !pkg.shootTypes.includes(raw.shootType.trim())) {
    fields.shootType = 'Loại chụp không thuộc dịch vụ của gói.';
  }

  // Makeup bắt đầu 60 phút trước giờ chụp, nên phải còn trong cùng ngày.
  const wantsMakeup = Array.isArray(raw.extras) && raw.extras.includes('makeup');
  if (!fields.shootStart && wantsMakeup && minutes(raw.shootStart) < 60) {
    fields.shootStart = 'Có makeup thì giờ chụp từ 01:00 trở đi (makeup bắt đầu 60 phút trước).';
  }

  if (Object.keys(fields).length > 0) throw validationError(fields);
  return { ...parsed.data, pkg };
}

const minutes = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
const toHhmm = (total) => `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;

// ------------------------------------------------------------------ đọc

/** @param {{id: string, role: string}} user */
export function listConversations(user) {
  return listSummaries(db, user.role === 'customer' ? user.id : null);
}

/**
 * Hội thoại người gọi được mở: khách chỉ của mình (lọc trong WHERE), Admin mọi hội thoại.
 * Không thấy → 404 nếu không có hội thoại đó, 403 nếu có nhưng của khách khác.
 */
async function visibleConversation(dbOrTx, user, id, options) {
  const customerId = user.role === 'customer' ? user.id : null;
  const conversation = await findConversation(dbOrTx, id, customerId, options);
  if (conversation) return conversation;
  if (await conversationExists(dbOrTx, id)) throw forbidden(MESSAGES.notOwner);
  throw notFound(MESSAGES.notFound);
}

export async function getConversation(user, id) {
  const conversation = await visibleConversation(db, user, id);
  const messages = await listMessages(db, conversation.id);
  return {
    id: conversation.id,
    customer: conversation.customer,
    status: conversation.status,
    bookingId: conversation.bookingId,
    updatedAt: toStudioIso(conversation.updatedAt),
    messages,
  };
}

// ------------------------------------------------------------------ ghi

/** Trạng thái sau khi thêm tin (PO #4): chỉ Admin trả lời hội thoại Chưa trả lời mới đổi trạng thái. */
function statusAfterMessage(conversation, sender) {
  if (sender.role === 'admin' && conversation.status === 'Chưa trả lời') return 'Đang tư vấn';
  return conversation.status;
}

/** Thêm tin vào hội thoại đã khoá trong tx; trả {message, conversation}. */
async function appendMessage(tx, conversation, sender, { type, text, requestId = null, now }) {
  const seq = conversation.messageSeq + 1;
  const messageId = `m-${conversation.id.slice('c-'.length)}-${seq}`;
  const ref = await insertMessage(tx, {
    conversationId: conversation.id, seq, messageId, type, senderId: sender.id, text, now, requestId,
    status: statusAfterMessage(conversation, sender),
  });
  return { message: await getMessage(tx, messageId), conversation: ref };
}

/**
 * POST /api/conversations/:id/messages. Thứ tự: 404 → 403 (chủ) → 400 → 409.
 * @param {{id: string, role: string}} user
 */
export async function postToConversation(user, id, body) {
  return transaction(async (tx) => {
    const conversation = await visibleConversation(tx, user, id, { forUpdate: true });
    const { text } = parseText(body);
    // A5: hội thoại Hoàn thành không nhận thêm tin của khách; Admin vẫn nhắn được.
    if (user.role === 'customer' && conversation.status === COMPLETED) throw conflict(MESSAGES.completed);
    return appendMessage(tx, conversation, user, { type: 'text', text, now: realNow() });
  });
}

function parseText(body) {
  return textBody.parse(body ?? {});
}

/**
 * Hội thoại nhận tin của khách (đã khoá trong tx), mở mới nếu cần.
 * allowBooked: tin chat được nối vào hội thoại chưa Hoàn thành đã có booking; yêu cầu đặt chụp thì không.
 */
async function targetConversation(tx, customerId, { allowBooked }) {
  await lockCustomer(tx, customerId);
  const withoutBooking = await findOpenConversation(tx, customerId, { withoutBooking: true });
  if (withoutBooking) return withoutBooking;
  if (allowBooked) {
    const open = await findOpenConversation(tx, customerId, { withoutBooking: false });
    if (open) return open;
  }
  const number = await nextCounter(tx, 'conversation');
  const id = `c-${number}`;
  await insertConversation(tx, { id, customerId, now: realNow() });
  return findConversation(tx, id, customerId, { forUpdate: true });
}

/** POST /api/messages — chỉ khách; conversationId trong body (nếu có) bị bỏ qua. */
export async function postFromServicePage(user, body) {
  const { text } = parseText(body);
  return transaction(async (tx) => {
    const conversation = await targetConversation(tx, user.id, { allowBooked: true });
    return appendMessage(tx, conversation, user, { type: 'text', text, now: realNow() });
  });
}

/** POST /api/booking-requests — chỉ khách; không giữ chỗ, không tạo booking. */
export async function postBookingRequest(user, body) {
  const input = await parseBookingRequest(body);
  return transaction(async (tx) => {
    const conversation = await targetConversation(tx, user.id, { allowBooked: false });
    const number = await nextCounter(tx, 'booking_request');
    const requestId = `br-${number}`;
    const now = realNow();
    await insertBookingRequest(tx, {
      id: requestId,
      number,
      customerId: user.id,
      conversationId: conversation.id,
      shootType: input.shootType,
      packageId: input.pkg.id,
      packageName: input.pkg.name,
      date: input.date,
      shootStart: input.shootStart,
      makeupStart: input.extras.includes('makeup') ? toHhmm(minutes(input.shootStart) - 60) : null,
      extras: input.extras,
      note: input.note,
      now,
    });
    return appendMessage(tx, conversation, user, { type: 'request', text: input.note, requestId, now });
  });
}
