// Booking (docs/api/06-bookings.md): tạo từ đề xuất khách đã đồng ý (R2), xem, liệt kê, đổi giờ (R7, C1, C3, C7), hủy (PO #3, C2).
// - Giá = giá gói; cọc 30% và còn lại 70% do máy chủ tính (R3, PO #6). Body có trường giá → 400.
// - Người makeup, thợ chụp, phòng, gói, dịch vụ thêm phải trùng đề xuất khách đã đồng ý; giờ lấy từ đề xuất.
// - Không kiểm trùng người/phòng (Chờ cọc 30% chưa giữ chỗ); chỉ kiểm giờ mở cửa hiện tại (C4).
// - Một hội thoại tối đa một booking, kể cả Đã hủy (A2). Mọi ghi trong một transaction.
import { z } from 'zod';
import { query, transaction, nextCounter } from '../db/pool.js';
import { findConversation } from '../db/conversations.js';
import {
  bookingCodeOfConversation,
  bookingExists,
  findPackageForBooking,
  findVisibleBooking,
  getBooking,
  insertBooking,
  listVisibleBookings,
  lockBooking,
  pendingPaymentUntil,
  shootJobStatus,
  updateBookingSlot,
} from '../db/bookings.js';
import { findProposalForUpdate, proposalUsedByBooking } from '../db/proposals.js';
import { listRooms, listStaff, lockScheduleDay } from '../db/schedule.js';
import { realNow } from '../config.js';
import { AppError, conflict, forbidden, notFound, validationError } from '../errors.js';
import { zodFields } from '../middleware/error.js';
import { checkSlot, parseSlot, windowsAt } from './schedule.js';
import { afterReschedule, cancelBookingEffects, holdBooking } from './hold.js';
import { toStudioIso } from '../time.js';

const db = { query };

const DEPOSIT_PERCENT = 30;
const PRICE_FIELDS = ['price', 'deposit', 'remainder', 'paid'];
const EXTRAS_MESSAGE = 'Dịch vụ thêm chỉ gồm makeup và costume, không lặp.';

/** Cọc = 30% giá làm tròn xuống tới 1.000đ (06-bookings.md); còn lại = giá − cọc, nên tổng luôn bằng giá. */
export function splitPrice(price) {
  const deposit = Math.floor((price * DEPOSIT_PERCENT) / 100 / 1000) * 1000;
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
    else if (!wantsMakeup && raw.makeupStaffId !== undefined)
      fields.makeupStaffId = 'Không có makeup thì không chọn nhân viên makeup.';
    else if (wantsMakeup && !staffWith(raw.makeupStaffId, 'makeup'))
      fields.makeupStaffId = 'Nhân viên makeup không có trong danh sách.';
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
      throw conflict('Giờ của đề xuất nằm ngoài giờ mở cửa hiện tại. Hãy gửi đề xuất mới.', {
        reasons: hours.reasons,
        suggestions: [],
      });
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
      makeup: proposal.makeup && {
        start: proposal.makeup.start,
        end: proposal.makeup.end,
        staffId: proposal.makeup.staff.id,
      },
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

// ------------------------------------------------------------------ xem

/** Người xem cho truy vấn có lọc quyền: Admin không lọc; khách và nhân viên lọc trong WHERE. */
const viewerOf = (user) => (user.role === 'admin' ? null : { id: user.id, role: user.role });

/** GET /api/bookings — khách: booking của mình; Admin: tất cả; mã tăng dần. */
export async function listBookings(user) {
  return listVisibleBookings(db, viewerOf(user));
}

/** GET /api/bookings/:code — 404 nếu không có; 403 nếu có mà người gọi không phải chủ / không được giao. */
export async function getBookingFor(user, code) {
  const booking = await findVisibleBooking(db, code, viewerOf(user));
  if (booking) return booking;
  if (await bookingExists(db, code)) throw forbidden('Bạn không có quyền xem booking này.');
  throw notFound(`Không tìm thấy booking ${code}.`);
}

// ------------------------------------------------------------------ đổi giờ, hủy

const OPEN_STATUSES = ['Chờ cọc 30%', 'Đã đặt lịch'];
const hhmmOf = (date) => toStudioIso(date).slice(11, 16);
/** "đã Hoàn thành" (như ví dụ của hợp đồng) hoặc "đã bị hủy". */
const closedPhrase = (status) => (status === 'Đã hủy' ? 'đã bị hủy' : `đã ${status}`);

async function lockOrNotFound(tx, code) {
  const booking = await lockBooking(tx, code);
  if (!booking) throw notFound(`Không tìm thấy booking ${code}.`);
  return booking;
}

/** C2, C3: đang có lần thanh toán Chờ thanh toán còn hạn → 409 nói đến mấy giờ thì làm được. */
async function refuseWhilePaying(tx, code, action) {
  const until = await pendingPaymentUntil(tx, code, realNow());
  if (until) throw conflict(`Khách đang thanh toán ${code}, đến ${hhmmOf(until)} mới ${action} được.`);
}

/** Body đổi giờ: trường giá → 400; slot (mặc định người và phòng hiện tại) như body slot của 04-schedule.md. */
async function parseReschedule(tx, booking, body) {
  const raw = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const fields = {};
  for (const key of PRICE_FIELDS) {
    if (Object.hasOwn(raw, key)) fields[key] = 'Giá do hệ thống tính theo gói.';
  }
  const currentStaff = [booking.makeupStaffId, booking.shootStaffId].filter(Boolean);
  let slot = null;
  try {
    // Gói và dịch vụ thêm không đổi ở đây (C7): lấy từ booking, không từ body.
    slot = await parseSlot(
      {
        date: raw.date,
        shootStart: raw.shootStart,
        packageId: booking.packageId,
        extras: booking.extras,
        staffIds: raw.staffIds === undefined ? currentStaff : raw.staffIds,
        roomId: raw.roomId === undefined ? booking.roomId : raw.roomId,
      },
      tx,
    );
  } catch (err) {
    if (!(err instanceof AppError) || err.code !== 'VALIDATION') throw err;
    Object.assign(fields, err.fields);
  }
  if (Object.keys(fields).length > 0) throw validationError(fields);
  return slot;
}

/**
 * PATCH /api/bookings/:code — chỉ Admin. Thứ tự: 404 → 400 → 409.
 * Hợp lệ: đổi ngày/giờ/người/phòng, trạng thái giữ nguyên (PO #5); Đã đặt lịch → việc và nhắc theo giờ mới;
 * Chờ cọc 30% đã có cọc Đã thanh toán → Đã đặt lịch bằng khoản cọc đã nhận (C1).
 */
export async function rescheduleBooking(code, body) {
  return transaction(async (tx) => {
    const booking = await lockOrNotFound(tx, code);
    const slot = await parseReschedule(tx, booking, body);

    if (!OPEN_STATUSES.includes(booking.status)) {
      throw conflict(`Booking ${code} ${closedPhrase(booking.status)}, không đổi giờ được.`);
    }
    const shoot = await shootJobStatus(tx, code);
    if (shoot === 'Đang làm' || shoot === 'Hoàn thành') {
      throw conflict(`Buổi chụp ${code} đã bắt đầu, không đổi giờ được.`);
    }
    await refuseWhilePaying(tx, code, 'đổi giờ');

    // Kiểm như POST /api/schedule/check, không tính chính booking này; giờ mở cửa hiện tại (C4).
    // Khoá lịch ngày mới: không cùng lúc với một lần giữ chỗ khác trong ngày đó.
    await lockScheduleDay(tx, slot.date);
    const check = await checkSlot(slot, { db: tx, ignoreBookingCode: code });
    if (check.clash) {
      const message = check.busy ? 'Giờ mới bị trùng lịch.' : 'Giờ mới nằm ngoài giờ mở cửa.';
      throw conflict(message, { reasons: check.reasons, suggestions: check.suggestions });
    }

    const windows = windowsAt(slot, slot.shootStart);
    await updateBookingSlot(tx, code, {
      date: slot.date,
      makeup: windows.makeup && {
        start: windows.makeup.start,
        end: windows.makeup.end,
        staffId: windows.makeup.staff.id,
      },
      shoot: { start: windows.shoot.start, end: windows.shoot.end, staffId: windows.shoot.staff.id },
      roomId: slot.room.id,
    });

    if (booking.status === 'Chờ cọc 30%' && booking.depositStatus === 'Đã thanh toán') {
      await holdBooking(tx, code, booking.editStaffId); // C1: khoản cọc được bảo lưu
    } else {
      await afterReschedule(tx, code);
    }
    return { booking: await getBooking(tx, code) };
  });
}

/** POST /api/bookings/:code/cancel — chỉ Admin. Thứ tự: 404 → 409. paid và payments giữ nguyên (PO #3). */
export async function cancelBooking(code) {
  return transaction(async (tx) => {
    const booking = await lockOrNotFound(tx, code);
    if (!OPEN_STATUSES.includes(booking.status)) {
      throw conflict(`Booking ${code} ${closedPhrase(booking.status)}, không hủy được.`);
    }
    await refuseWhilePaying(tx, code, 'hủy');
    await cancelBookingEffects(tx, code);
    return { booking: await getBooking(tx, code) };
  });
}
