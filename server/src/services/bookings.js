// Booking (docs/api/06-bookings.md). Phần này: POST /api/bookings — tạo booking từ đề xuất khách đã đồng ý (R2).
// - Giá = giá gói; cọc 30% và còn lại 70% do máy chủ tính (R3, PO #6). Body có trường giá → 400.
// - Người makeup, thợ chụp, phòng, gói, dịch vụ thêm phải trùng đề xuất khách đã đồng ý; giờ lấy từ đề xuất.
// - Không kiểm trùng người/phòng (Chờ cọc 30% chưa giữ chỗ); chỉ kiểm giờ mở cửa hiện tại (C4).
// - Một hội thoại tối đa một booking, kể cả Đã hủy (A2). Mọi ghi trong một transaction.
import { z } from 'zod';
import { query, transaction, nextCounter } from '../db/pool.js';
import { findConversation } from '../db/conversations.js';
import { bookingCodeOfConversation, findPackageForBooking, getBooking, insertBooking } from '../db/bookings.js';
import { findProposalForUpdate, proposalUsedByBooking } from '../db/proposals.js';
import { listRooms, listStaff } from '../db/schedule.js';
import { realNow } from '../config.js';
import { conflict, notFound, validationError } from '../errors.js';
import { zodFields } from '../middleware/error.js';
import { checkSlot } from './schedule.js';

const db = { query };

const DEPOSIT_PERCENT = 30;
const PRICE_FIELDS = ['price', 'deposit', 'remainder', 'paid'];
const EXTRAS_MESSAGE = 'Dịch vụ thêm chỉ gồm makeup và costume, không lặp.';

/** Cọc 30% làm tròn tới đồng; còn lại = giá − cọc, nên cọc + còn lại luôn bằng giá. */
export function splitPrice(price) {
  const deposit = Math.round((price * DEPOSIT_PERCENT) / 100);
  return { price, deposit, remainder: price - deposit };
}

const optionalId = (message) => z.string({ error: message }).min(1, message);

const createBody = z.object({
  conversationId: optionalId('Chọn hội thoại.'),
  proposalId: optionalId('Chọn đề xuất khách đã đồng ý.'),
  packageId: optionalId('Chọn một gói có trong catalogue.'),
  shootType: optionalId('Chọn loại chụp.'),
  extras: z
    .array(z.enum(['makeup', 'costume']), { error: EXTRAS_MESSAGE })
    .refine((list) => new Set(list).size === list.length, EXTRAS_MESSAGE)
    .default([]),
  makeupStaffId: z.string({ error: 'Chọn nhân viên makeup.' }).optional(),
  shootStaffId: optionalId('Chọn một thợ chụp.'),
  editStaffId: optionalId('Chọn người chỉnh ảnh (một thợ chụp).'),
  roomId: optionalId('Chọn một phòng có thật.'),
});

/** Kiểm body: zod rồi đối chiếu gói, nhân viên, phòng trong CSDL. Lỗi → 400 với đủ các trường sai. */
async function parseCreateBody(body) {
  const raw = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const parsed = createBody.safeParse(raw);
  const fields = parsed.success ? {} : zodFields(parsed.error);
  for (const key of Object.keys(fields)) {
    if (key.startsWith('extras.')) {
      fields.extras ??= EXTRAS_MESSAGE;
      delete fields[key];
    }
  }
  for (const key of PRICE_FIELDS) {
    if (Object.hasOwn(raw, key)) fields[key] = 'Giá do hệ thống tính theo gói.';
  }

  const [staff, rooms] = await Promise.all([listStaff(db), listRooms(db)]);
  const staffWith = (id, skill) => staff.find((s) => s.id === id && s.skill === skill) ?? null;

  let pkg = null;
  if (!fields.packageId) {
    pkg = await findPackageForBooking(db, raw.packageId);
    if (!pkg) fields.packageId = 'Chọn một gói có trong catalogue.';
  }
  if (pkg && !fields.shootType && !pkg.shootTypes.includes(raw.shootType)) {
    fields.shootType = 'Loại chụp không thuộc dịch vụ của gói.';
  }

  const wantsMakeup = Array.isArray(raw.extras) && raw.extras.includes('makeup');
  if (!fields.makeupStaffId && !fields.extras) {
    if (wantsMakeup && raw.makeupStaffId === undefined) fields.makeupStaffId = 'Có makeup thì chọn nhân viên makeup.';
    else if (!wantsMakeup && raw.makeupStaffId !== undefined) fields.makeupStaffId = 'Không có makeup thì không chọn nhân viên makeup.';
    else if (wantsMakeup && !staffWith(raw.makeupStaffId, 'makeup')) fields.makeupStaffId = 'Nhân viên makeup không có trong danh sách.';
  }
  if (!fields.shootStaffId && !staffWith(raw.shootStaffId, 'photographer')) {
    fields.shootStaffId = 'Thợ chụp không có trong danh sách.';
  }
  if (!fields.editStaffId && !staffWith(raw.editStaffId, 'photographer')) {
    fields.editStaffId = 'Người chỉnh ảnh phải là một thợ chụp (C11).';
  }
  if (!fields.roomId && !rooms.some((r) => r.id === raw.roomId)) fields.roomId = 'Chọn một phòng có thật.';

  if (Object.keys(fields).length > 0) throw validationError(fields);
  return { ...parsed.data, pkg };
}

/** Trường của body khác với đề xuất khách đã đồng ý; [] nếu trùng hết. */
function differencesFromProposal(input, proposal) {
  const differences = [];
  const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
  if (input.packageId !== proposal.packageId) differences.push('gói');
  if (!sameSet(input.extras, proposal.extras)) differences.push('dịch vụ thêm');
  if ((input.makeupStaffId ?? null) !== (proposal.makeup?.staff.id ?? null)) differences.push('nhân viên makeup');
  if (input.shootStaffId !== proposal.shoot.staff.id) differences.push('thợ chụp');
  if (input.roomId !== proposal.shoot.room.id) differences.push('phòng');
  return differences;
}

/**
 * POST /api/bookings — chỉ Admin. Thứ tự: 400 → 404 → 409.
 * @param {{id: string, role: string}} admin
 */
export async function createBooking(admin, body) {
  const input = await parseCreateBody(body);

  return transaction(async (tx) => {
    const conversation = await findConversation(tx, input.conversationId, null, { forUpdate: true });
    if (!conversation) throw notFound('Không tìm thấy hội thoại.');
    const proposal = await findProposalForUpdate(tx, input.proposalId, null);
    if (!proposal) throw notFound('Không tìm thấy đề xuất.');

    if (proposal.conversationId !== conversation.id) throw conflict('Đề xuất không thuộc hội thoại này.');
    const existing = await bookingCodeOfConversation(tx, conversation.id);
    if (existing) throw conflict(`Hội thoại này đã có booking ${existing}.`);
    const used = await proposalUsedByBooking(tx, proposal.id);
    if (used) throw conflict(`Đề xuất này đã được dùng cho booking ${used}.`);
    if (proposal.status !== 'Đã đồng ý') throw conflict('Khách chưa đồng ý giờ đề xuất.');

    const differences = differencesFromProposal(input, proposal);
    if (differences.length > 0) {
      throw conflict(`Booking phải theo đúng đề xuất khách đã đồng ý: ${differences.join(', ')} khác với đề xuất.`);
    }

    // C4: giờ của đề xuất phải còn trong giờ mở cửa hiện tại; không kiểm trùng (Chờ cọc 30% chưa giữ chỗ).
    const slot = {
      date: proposal.date,
      shootStart: proposal.shootStart,
      pkg: { durationMinutes: input.pkg.durationMinutes },
      photographer: proposal.shoot.staff,
      makeupArtist: proposal.makeup ? proposal.makeup.staff : null,
      room: proposal.shoot.room,
    };
    const hours = await checkSlot(slot, { db: tx, checkPeopleAndRooms: false, withSuggestions: false });
    if (hours.clash) {
      throw conflict('Giờ của đề xuất nằm ngoài giờ mở cửa hiện tại. Hãy gửi đề xuất mới.', { reasons: hours.reasons, suggestions: [] });
    }

    const number = await nextCounter(tx, 'booking');
    const code = `GS-${number}`;
    await insertBooking(tx, {
      code,
      number,
      customerId: conversation.customerId,
      conversationId: conversation.id,
      proposalId: proposal.id,
      packageId: input.pkg.id,
      shootType: input.shootType,
      date: proposal.date,
      makeup: proposal.makeup && { start: proposal.makeup.start, end: proposal.makeup.end, staffId: proposal.makeup.staff.id },
      shoot: { start: proposal.shoot.start, end: proposal.shoot.end, staffId: proposal.shoot.staff.id },
      roomId: proposal.shoot.room.id,
      editStaffId: input.editStaffId,
      ...splitPrice(input.pkg.price),
      extras: input.extras,
      now: realNow(),
    });
    return { booking: await getBooking(tx, code) };
  });
}
