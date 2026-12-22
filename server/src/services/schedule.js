// Lịch và kiểm tra trùng (docs/api/04-schedule.md; PO PA#4 C4; rubric R1). Dùng chung cho:
//   POST /api/schedule/check, đề xuất giờ (05), tạo/đổi giờ booking (06), kiểm lại khi cọc (07, R4).
// - Khung nửa mở [start, end): chạm nhau không trùng (C4).
// - Chỉ booking Đã đặt lịch và khung bận cố định (busy_blocks) làm bận; Chờ cọc 30%, Đã hủy, đề xuất thì không.
// - Giờ mở cửa theo ngày thường / cuối tuần trong settings; ngoài giờ là một câu lý do, không phải lỗi 400.
// - Gợi ý: tối đa 3 giờ cùng ngày, cùng người và phòng, bước 60 phút quanh shootStart, gần nhất trước
//   (bằng nhau thì sớm hơn trước), không trùng và trong giờ mở cửa.
import { z } from 'zod';
import { query } from '../db/pool.js';
import { findPackage, getOpeningHours, listBusy, listRooms, listStaff } from '../db/schedule.js';
import { validationError } from '../errors.js';
import { zodFields } from '../middleware/error.js';
import { HHMM, dayName, isCalendarDate, isWeekend, minutes, toHhmm } from './clock.js';

const db = { query };

const MAKEUP_MINUTES = 60;
const SUGGESTION_STEP_MINUTES = 60;
const MAX_SUGGESTIONS = 3;
const DAY_MINUTES = 24 * 60;

export const DATE_MESSAGE = 'Chọn ngày dạng YYYY-MM-DD (ngày có thật).';

// ------------------------------------------------------------------ kiểm dữ liệu vào

const dateQuery = z.object({
  date: z.string({ error: DATE_MESSAGE }).refine(isCalendarDate, DATE_MESSAGE),
});

const EXTRAS_MESSAGE = 'Dịch vụ thêm chỉ gồm makeup và costume, không lặp.';
const slotBody = z.object({
  date: z.string({ error: DATE_MESSAGE }).refine(isCalendarDate, DATE_MESSAGE),
  shootStart: z
    .string({ error: 'Chọn giờ dạng HH:MM, phút 00 hoặc 30.' })
    .refine((v) => HHMM.test(v) && ['00', '30'].includes(v.slice(3)), 'Chọn giờ dạng HH:MM, phút 00 hoặc 30.'),
  packageId: z.string({ error: 'Chọn một gói có trong catalogue.' }),
  extras: z
    .array(z.enum(['makeup', 'costume']), { error: EXTRAS_MESSAGE })
    .refine((list) => new Set(list).size === list.length, EXTRAS_MESSAGE)
    .default([]),
  staffIds: z
    .array(z.string(), { error: 'Chọn nhân viên, không lặp.' })
    .min(1, 'Chọn nhân viên, không lặp.')
    .refine((list) => new Set(list).size === list.length, 'Chọn nhân viên, không lặp.'),
  roomId: z.string({ error: 'Chọn một phòng có thật.' }),
});

/** GET /api/schedule?date= — chỉ một date hợp lệ. */
export function parseDateQuery(rawQuery) {
  const parsed = dateQuery.safeParse(rawQuery ?? {});
  if (!parsed.success) throw validationError({ date: DATE_MESSAGE });
  return parsed.data.date;
}

/**
 * Body slot (dùng chung cho kiểm tra lịch và đề xuất giờ): kiểm dạng bằng zod, rồi đối chiếu gói, nhân viên, phòng
 * trong CSDL. Lỗi → 400 với đủ các trường sai. Trả slot đã giải: tên người/phòng, thời lượng gói.
 * @param {{query: Function}} [dbOrTx]
 */
export async function parseSlot(body, dbOrTx = db) {
  const raw = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const parsed = slotBody.safeParse(raw);
  const fields = parsed.success ? {} : zodFields(parsed.error);
  for (const key of Object.keys(fields)) {
    // Lỗi của phần tử mảng gộp về tên trường.
    const [base] = key.split('.');
    if (base !== key) {
      fields[base] ??= base === 'extras' ? EXTRAS_MESSAGE : 'Chọn nhân viên, không lặp.';
      delete fields[key];
    }
  }

  const [staff, rooms] = await Promise.all([listStaff(dbOrTx), listRooms(dbOrTx)]);

  let pkg = null;
  if (!fields.packageId) {
    pkg = await findPackage(dbOrTx, raw.packageId);
    if (!pkg) fields.packageId = 'Chọn một gói có trong catalogue.';
  }

  const room = fields.roomId ? null : (rooms.find((r) => r.id === raw.roomId) ?? null);
  if (!fields.roomId && !room) fields.roomId = 'Chọn một phòng có thật.';

  let photographer = null;
  let makeupArtist = null;
  if (!fields.staffIds) {
    const people = raw.staffIds.map((id) => staff.find((s) => s.id === id));
    if (people.some((p) => !p)) {
      fields.staffIds = 'Có nhân viên không tồn tại.';
    } else {
      const photographers = people.filter((p) => p.skill === 'photographer');
      const makeupArtists = people.filter((p) => p.skill === 'makeup');
      const wantsMakeup = Array.isArray(raw.extras) && raw.extras.includes('makeup');
      if (photographers.length !== 1) {
        fields.staffIds = 'Chọn đúng 1 thợ chụp.';
      } else if (!fields.extras && wantsMakeup && makeupArtists.length !== 1) {
        fields.staffIds = 'Có makeup thì chọn đúng 1 nhân viên makeup.';
      } else if (!fields.extras && !wantsMakeup && makeupArtists.length !== 0) {
        fields.staffIds = 'Không có makeup thì không chọn nhân viên makeup.';
      } else {
        [photographer] = photographers;
        [makeupArtist] = makeupArtists;
      }
    }
  }

  if (Object.keys(fields).length > 0) throw validationError(fields);

  const { date, shootStart, extras } = parsed.data;
  return {
    date,
    shootStart,
    extras,
    pkg,
    photographer: { id: photographer.id, name: photographer.name },
    makeupArtist: extras.includes('makeup') ? { id: makeupArtist.id, name: makeupArtist.name } : null,
    room: { id: room.id, name: room.name },
  };
}

// ------------------------------------------------------------------ khung, lý do, gợi ý

/**
 * Khung makeup và chụp (số phút từ 00:00 của ngày `date`; có thể < 0 hoặc > 24 giờ khi slot lấn sang ngày khác).
 * @param {{pkg: {durationMinutes: number}, photographer: {id, name}, makeupArtist: {id, name}|null, room: {id, name}}} slot
 * @param {number} start phút bắt đầu chụp
 */
function spansAt(slot, start) {
  return {
    makeup: slot.makeupArtist ? { start: start - MAKEUP_MINUTES, end: start, staff: slot.makeupArtist } : null,
    shoot: { start, end: start + slot.pkg.durationMinutes, staff: slot.photographer, room: slot.room },
  };
}

/** Dạng `window` của hợp đồng cho một giờ chụp nằm trong ngày (gợi ý luôn nằm trong giờ mở cửa). */
export function windowsAt(slot, shootStart) {
  const spans = spansAt(slot, minutes(shootStart));
  return {
    makeup: spans.makeup
      ? { start: toHhmm(spans.makeup.start), end: toHhmm(spans.makeup.end), staff: spans.makeup.staff }
      : null,
    shoot: {
      start: toHhmm(spans.shoot.start),
      end: toHhmm(spans.shoot.end),
      staff: spans.shoot.staff,
      room: spans.shoot.room,
    },
  };
}

/** Giờ của một mốc trong câu lý do; mốc lấn sang ngày khác ghi rõ hôm trước / hôm sau. */
function clockText(total) {
  if (total < 0) return `${toHhmm(total + DAY_MINUTES)} hôm trước`;
  if (total >= DAY_MINUTES) return `${toHhmm(total - DAY_MINUTES)} hôm sau`;
  return toHhmm(total);
}

const spanText = (span) => `${clockText(span.start)}–${clockText(span.end)}`;

/** Giờ mở cửa của ngày `date` theo ngày thường / cuối tuần. */
function hoursOf(opening, date) {
  return isWeekend(date) ? opening.weekend : opening.weekday;
}

/** Câu giờ mở cửa nếu khung nào của slot ra ngoài giờ; null nếu nằm trong. */
function openingHoursReason(spans, hours, date) {
  const outside = (span) => span.start < minutes(hours.open) || span.end > minutes(hours.close);
  const parts = [];
  if (spans.makeup && outside(spans.makeup)) parts.push(`khung makeup ${spanText(spans.makeup)}`);
  if (outside(spans.shoot)) parts.push(`khung chụp ${spanText(spans.shoot)}`);
  if (parts.length === 0) return null;
  return `${dayName(date)} studio mở ${hours.open}–${hours.close} — ${parts.join(' và ')} nằm ngoài giờ mở cửa.`;
}

/** Mỗi người / phòng bận một câu: ai, bận khung nào (booking hoặc nhãn), trùng khung nào của slot. */
function busyReasons(spans, busy) {
  const reasons = [];
  const check = (name, matches, span, what) => {
    for (const b of busy.filter(matches)) {
      // Nửa mở [start, end): chạm nhau không trùng (C4).
      if (span.start < minutes(b.end) && minutes(b.start) < span.end) {
        reasons.push(
          `${name} bận ${b.start}–${b.end} (${b.bookingId ?? b.label}) — trùng khung ${what} ${spanText(span)}.`,
        );
      }
    }
  };
  if (spans.makeup) check(spans.makeup.staff.name, (b) => b.staffId === spans.makeup.staff.id, spans.makeup, 'makeup');
  check(spans.shoot.staff.name, (b) => b.staffId === spans.shoot.staff.id, spans.shoot, 'chụp');
  check(spans.shoot.room.name, (b) => b.roomId === spans.shoot.room.id, spans.shoot, 'chụp');
  return reasons;
}

/**
 * Kiểm một slot đã giải (parseSlot hoặc dựng từ booking/đề xuất).
 * @param {object} slot
 * @param {{db?: {query: Function}, ignoreBookingCode?: string|null, checkOpeningHours?: boolean,
 *          withSuggestions?: boolean}} [options]
 *   ignoreBookingCode: booking đang đổi giờ / kiểm lại không tự chặn mình.
 *   checkOpeningHours: false cho lần kiểm lại khi cọc (R4, C4: chỉ xét người và phòng).
 *   checkPeopleAndRooms: false khi tạo booking Chờ cọc 30% (chưa giữ chỗ, chỉ xét giờ mở cửa hiện tại — C4).
 * @returns {Promise<{clash: boolean, reasons: string[], suggestions: object[], busy: boolean}>}
 *   busy: có ít nhất một người/phòng bận (khác với chỉ ngoài giờ mở cửa) — để chọn câu message của 409.
 */
export async function checkSlot(
  slot,
  {
    db: dbOrTx = db,
    ignoreBookingCode = null,
    checkOpeningHours = true,
    checkPeopleAndRooms = true,
    withSuggestions = true,
  } = {},
) {
  const [busy, opening] = await Promise.all([listBusy(dbOrTx, slot.date, ignoreBookingCode), getOpeningHours(dbOrTx)]);
  const hours = hoursOf(opening, slot.date);

  const reasonsOf = (start) => {
    const spans = spansAt(slot, start);
    const opened = checkOpeningHours ? openingHoursReason(spans, hours, slot.date) : null;
    return { opened: opened ? [opened] : [], busy: checkPeopleAndRooms ? busyReasons(spans, busy) : [] };
  };
  const reasonsAt = (start) => {
    const r = reasonsOf(start);
    return [...r.opened, ...r.busy];
  };

  const found = reasonsOf(minutes(slot.shootStart));
  const reasons = [...found.opened, ...found.busy];
  if (reasons.length === 0) return { clash: false, reasons: [], suggestions: [], busy: false };
  return {
    clash: true,
    busy: found.busy.length > 0,
    reasons,
    suggestions: withSuggestions ? suggest(slot, hours, (s) => reasonsAt(s).length === 0) : [],
  };
}

/** Giờ trống thay thế: bước 60 phút quanh shootStart, gần nhất trước, bằng nhau thì sớm hơn trước. */
function suggest(slot, hours, isFree) {
  const requested = minutes(slot.shootStart);
  const fitsHours = (start) => {
    const earliest = slot.makeupArtist ? start - MAKEUP_MINUTES : start;
    return earliest >= minutes(hours.open) && start + slot.pkg.durationMinutes <= minutes(hours.close);
  };
  const candidates = [];
  for (let k = 1; k * SUGGESTION_STEP_MINUTES < DAY_MINUTES; k += 1) {
    for (const start of [requested - k * SUGGESTION_STEP_MINUTES, requested + k * SUGGESTION_STEP_MINUTES]) {
      if (start >= 0 && start < DAY_MINUTES && fitsHours(start)) candidates.push(start);
    }
  }
  candidates.sort((a, b) => Math.abs(a - requested) - Math.abs(b - requested) || a - b);

  const result = [];
  for (const start of candidates) {
    if (result.length === MAX_SUGGESTIONS) break;
    const shootStart = toHhmm(start);
    if (isFree(start)) result.push({ shootStart, ...windowsAt(slot, shootStart) });
  }
  return result;
}

// ------------------------------------------------------------------ lịch trong ngày

/** GET /api/schedule — lịch bận của từng nhân viên và phòng, sớm nhất trước. */
export async function scheduleOf(date) {
  const [busy, opening, staff, rooms] = await Promise.all([
    listBusy(db, date),
    getOpeningHours(db),
    listStaff(db),
    listRooms(db),
  ]);
  const byStart = (a, b) => minutes(a.start) - minutes(b.start) || minutes(a.end) - minutes(b.end);
  const view = ({ start, end, label, bookingId }) => ({ start, end, label, bookingId });
  return {
    date,
    openingHours: hoursOf(opening, date),
    staff: staff.map((s) => ({
      ...s,
      busy: busy
        .filter((b) => b.staffId === s.id)
        .sort(byStart)
        .map(view),
    })),
    rooms: rooms.map((r) => ({
      id: r.id,
      name: r.name,
      busy: busy
        .filter((b) => b.roomId === r.id)
        .sort(byStart)
        .map(view),
    })),
  };
}
