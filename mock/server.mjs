// GradStudio mock API — PA#3.
// Run: node mock/server.mjs   (PORT, default 3001; MOCK_MODE = normal | slow | error | empty)
// Only Node built-in modules. Starts from mock/data/*.json, keeps every change in memory,
// starts over when restarted. The contract is docs/api/ — this file answers as it says.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT) || 3001;
const MODE = ['normal', 'slow', 'error', 'empty'].includes(process.env.MOCK_MODE) ? process.env.MOCK_MODE : 'normal';
const DELAY = MODE === 'slow' ? 2000 : 150;
const DATA_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data');
const MAX_BODY = 20 * 1024 * 1024;

// ------------------------------------------------------------------ data (in memory)

const db = {};
for (const f of fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json'))) {
  db[path.basename(f, '.json')] = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
}
const counters = { request: 0, proposal: 0, payment: 0 };

// A fixed clock so ids and times are the same on every fresh start: each write moves it one minute.
let clock = Date.parse('2026-10-22T17:29:00+07:00');
const tick = () => { clock += 60_000; return iso(clock); };
function iso(ms) {
  const d = new Date(ms + 7 * 3600_000);
  return d.toISOString().slice(0, 19) + '+07:00';
}

const user = (id) => db.users.find((u) => u.id === id);
const packages = () => db.catalogue.services.flatMap((s) => s.packages.map((p) => ({ ...p, service: s })));
const packageById = (id) => packages().find((p) => p.id === id);
const staffList = () => db.users.filter((u) => u.role === 'staff');
const room = (id) => db.rooms.find((r) => r.id === id);
const conversation = (id) => db.conversations.find((c) => c.id === id);
const booking = (code) => db.bookings.find((b) => b.code === code);
const ref = (u) => ({ id: u.id, name: u.name });

// ------------------------------------------------------------------ helpers: errors, body, time

class ApiError extends Error {
  constructor(status, code, message, fields = {}, extra = {}) {
    super(message);
    Object.assign(this, { status, code, fields, extra });
  }
}
const fail = (status, code, message, fields, extra) => { throw new ApiError(status, code, message, fields, extra); };
const STATUS_CODE = { 400: 'VALIDATION', 401: 'UNAUTHENTICATED', 403: 'FORBIDDEN', 404: 'NOT_FOUND', 409: 'CONFLICT', 500: 'SERVER', 501: 'SERVER' };
const badRequest = (fields) => fail(400, 'VALIDATION', 'Dữ liệu chưa hợp lệ.', fields);
const forbidden = (message) => fail(403, 'FORBIDDEN', message);
const notFound = (message) => fail(404, 'NOT_FOUND', message);
const conflict = (message, extra) => fail(409, 'CONFLICT', message, {}, extra);

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new ApiError(400, 'VALIDATION', 'Body quá lớn.', {})); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

/** JSON body as an object. Empty body = {}. Not JSON (or not an object) → 400 with fields {}. */
function jsonBody(ctx) {
  const text = ctx.raw.toString('utf8').trim();
  if (!text) return {};
  let v;
  try { v = JSON.parse(text); } catch { badRequest({}); }
  if (!v || typeof v !== 'object' || Array.isArray(v)) badRequest({});
  return v;
}

const PRICE_FIELDS = ['price', 'deposit', 'remainder', 'paid'];
function priceFieldErrors(body, errors, extra = []) {
  for (const k of [...PRICE_FIELDS, ...extra]) if (k in body) errors[k] = 'Giá do hệ thống tính theo gói.';
}

const isStr = (v) => typeof v === 'string';
const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/;
const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const toHHMM = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
function isDate(v) {
  if (!isStr(v) || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}
const overlaps = (a1, a2, b1, b2) => a1 < b2 && b1 < a2; // [start, end)
const shortName = (fullName) => fullName.trim().split(/\s+/).pop();
const ddmmyyyy = (date) => date.split('-').reverse().join('/');

function extrasError(v) {
  if (v === undefined) return null;
  if (!Array.isArray(v) || v.some((x) => !['makeup', 'costume'].includes(x)) || new Set(v).size !== v.length) {
    return 'Extras chỉ gồm makeup và costume, không lặp.';
  }
  return null;
}

// ------------------------------------------------------------------ MOCK_MODE

/** empty mode: every list in a success answer becomes [], also inside objects. */
function emptyLists(v) {
  if (Array.isArray(v)) return [];
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, emptyLists(x)]));
  return v;
}
function applyMode(status, body) {
  return MODE === 'empty' && status < 300 ? emptyLists(body) : body;
}

// ------------------------------------------------------------------ auth

function caller(req) {
  const h = req.headers.authorization || '';
  const m = h.match(/^Bearer\s+(\S+)$/);
  if (!m) return null;
  const t = m[1].match(/^token-(.+)$/);
  const u = t && user(t[1]);
  return u && u.password ? u : null; // only accounts that can sign in hold a token
}

// ------------------------------------------------------------------ conversations

const messageId = (c) => `m-${c.id.slice(2)}-${c.messages.length + 1}`;
const fromOf = (u) => ({ id: u.id, name: u.fullName, role: u.role });
function customerOf(c) {
  const u = user(c.customerId);
  return { id: u.id, name: u.fullName, note: c.note };
}
function summary(c) {
  const last = c.messages[c.messages.length - 1];
  return {
    id: c.id, customer: customerOf(c), status: c.status, bookingId: c.bookingId,
    lastMessage: { id: last.id, type: last.type, from: last.from, text: last.text, sentAt: last.sentAt },
    updatedAt: last.sentAt,
  };
}
const detail = (c) => ({ id: c.id, customer: customerOf(c), status: c.status, bookingId: c.bookingId, updatedAt: c.messages[c.messages.length - 1].sentAt, messages: c.messages });
const convRef = (c) => ({ id: c.id, status: c.status, updatedAt: c.messages[c.messages.length - 1].sentAt });

function addMessage(c, u, type, text, extra = {}) {
  const m = { id: messageId(c), type, from: fromOf(u), text, sentAt: tick(), request: null, proposal: null, ...extra };
  c.messages.push(m);
  // PO #4: the first answer of an Admin moves Chưa trả lời → Đang tư vấn
  if (u.role === 'admin' && c.status === 'Chưa trả lời') c.status = 'Đang tư vấn';
  return m;
}

/** 404, then 403 when a customer opens someone else's conversation. */
function ownConversation(ctx) {
  const c = conversation(ctx.params.id);
  if (!c) notFound('Không tìm thấy hội thoại.');
  if (ctx.user.role === 'customer' && c.customerId !== ctx.user.id) forbidden('Bạn không có quyền xem hội thoại này.');
  return c;
}

// ------------------------------------------------------------------ schedule: slot, clash check, suggestions

/** Validate the slot body (04-schedule.md). Returns the parsed slot or throws 400 with every bad field. */
function parseSlot(body, errors = {}) {
  const { date, shootStart, packageId, roomId } = body;
  const extras = body.extras === undefined ? [] : body.extras;
  if (!isDate(date)) errors.date = 'Chọn ngày dạng YYYY-MM-DD.';
  const pkg = isStr(packageId) ? packageById(packageId) : null;
  if (!pkg) errors.packageId = 'Chọn một gói có trong catalogue.';
  const ex = extrasError(body.extras);
  if (ex) errors.extras = ex;
  const makeup = !ex && extras.includes('makeup');

  if (!isStr(shootStart) || !HHMM.test(shootStart) || !['00', '30'].includes(shootStart.slice(3))) {
    errors.shootStart = 'Chọn giờ dạng HH:MM, phút 00 hoặc 30.';
  } else if (pkg) {
    const { open, close } = db.settings.openingHours;
    const s = toMin(shootStart);
    if ((makeup ? s - 60 : s) < toMin(open) || s + pkg.durationMinutes > toMin(close)) {
      errors.shootStart = `Lịch (gồm cả makeup) phải nằm trong giờ mở cửa ${open}–${close}.`;
    }
  }

  let photographer = null, makeupArtist = null;
  const ids = body.staffIds;
  if (!Array.isArray(ids) || !ids.length || ids.some((x) => !isStr(x)) || new Set(ids).size !== ids.length) {
    errors.staffIds = 'Chọn nhân viên, không lặp.';
  } else {
    const people = ids.map((id) => staffList().find((s) => s.id === id));
    if (people.some((p) => !p)) errors.staffIds = 'Có nhân viên không tồn tại.';
    else {
      const ph = people.filter((p) => p.skill === 'photographer');
      const mu = people.filter((p) => p.skill === 'makeup');
      if (ph.length !== 1) errors.staffIds = 'Chọn đúng 1 thợ chụp.';
      else if (!ex && (makeup ? mu.length !== 1 : mu.length !== 0)) errors.staffIds = makeup ? 'Có makeup thì chọn đúng 1 nhân viên makeup.' : 'Không có makeup thì không chọn nhân viên makeup.';
      [photographer] = ph;
      [makeupArtist] = mu;
    }
  }
  const r = isStr(roomId) ? room(roomId) : null;
  if (!r) errors.roomId = 'Chọn một phòng có thật.';

  if (Object.keys(errors).length) badRequest(errors);
  return { date, shootStart, pkg, extras, makeup, photographer, makeupArtist: makeup ? makeupArtist : null, room: r };
}

function windowsAt(slot, start) {
  const s = toMin(start);
  return {
    makeup: slot.makeup ? { start: toHHMM(s - 60), end: toHHMM(s), staff: ref(slot.makeupArtist) } : null,
    shoot: { start: toHHMM(s), end: toHHMM(s + slot.pkg.durationMinutes), staff: ref(slot.photographer), room: { id: slot.room.id, name: slot.room.name } },
  };
}

/** Reasons (in words) why the slot clashes at `start`; [] when it is free. `ignore` = a booking not to count. */
function clashReasons(slot, start, ignore = null) {
  const w = windowsAt(slot, start);
  const blocks = db.busy.filter((b) => b.date === slot.date && (!ignore || b.bookingId !== ignore));
  const reasons = [];
  const check = (who, filter, win, what) => {
    for (const b of blocks.filter(filter)) {
      if (overlaps(toMin(win.start), toMin(win.end), toMin(b.start), toMin(b.end))) {
        reasons.push(`${who} bận ${b.start}–${b.end} (${b.bookingId || b.label}) — trùng khung ${what} ${win.start}–${win.end}.`);
      }
    }
  };
  if (w.makeup) check(slot.makeupArtist.name, (b) => b.staffId === slot.makeupArtist.id, w.makeup, 'makeup');
  check(slot.photographer.name, (b) => b.staffId === slot.photographer.id, w.shoot, 'chụp');
  check(slot.room.name, (b) => b.roomId === slot.room.id, w.shoot, 'chụp');
  return reasons;
}

/** Up to 3 free times the same day, same people and room, 60-minute steps, nearest first. */
function suggestionsFor(slot, ignore = null) {
  const { open, close } = db.settings.openingHours;
  const req = toMin(slot.shootStart);
  const fits = (s) => (slot.makeup ? s - 60 : s) >= toMin(open) && s + slot.pkg.durationMinutes <= toMin(close);
  const cands = [];
  for (let k = 1; k <= 24; k++) for (const s of [req - 60 * k, req + 60 * k]) if (s >= 0 && s < 24 * 60 && fits(s)) cands.push(s);
  cands.sort((a, b) => Math.abs(a - req) - Math.abs(b - req) || a - b);
  return cands
    .filter((s) => clashReasons(slot, toHHMM(s), ignore).length === 0)
    .slice(0, 3)
    .map((s) => ({ shootStart: toHHMM(s), ...windowsAt(slot, toHHMM(s)) }));
}

// ------------------------------------------------------------------ handlers: 01 auth

function login(ctx) {
  const b = jsonBody(ctx);
  const errors = {};
  const email = isStr(b.email) ? b.email.trim().toLowerCase() : null;
  if (!email) errors.email = 'Vui lòng nhập email.';
  else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Email không đúng định dạng.';
  if (!isStr(b.password) || !b.password.length) errors.password = 'Vui lòng nhập mật khẩu.';
  else if (b.password.length > 128) errors.password = 'Mật khẩu tối đa 128 ký tự.';
  if (Object.keys(errors).length) badRequest(errors);
  const u = db.users.find((x) => x.email && x.email.toLowerCase() === email);
  if (!u || u.password !== b.password) fail(401, 'UNAUTHENTICATED', 'Email hoặc mật khẩu không đúng.');
  return [200, { token: `token-${u.id}`, user: { id: u.id, name: u.name, role: u.role } }];
}

const me = (ctx) => [200, { user: { id: ctx.user.id, name: ctx.user.name, role: ctx.user.role } }];

// ------------------------------------------------------------------ handlers: 02 catalogue

const getCatalogue = () => [200, db.catalogue];

// ------------------------------------------------------------------ handlers: 03 conversations

function listConversations(ctx) {
  const list = db.conversations
    .filter((c) => ctx.user.role === 'admin' || c.customerId === ctx.user.id)
    .map(summary)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return [200, { conversations: list }];
}

const getConversation = (ctx) => [200, { conversation: detail(ownConversation(ctx)) }];

function postMessage(ctx) {
  const c = ownConversation(ctx);
  const b = jsonBody(ctx);
  const text = isStr(b.text) ? b.text.trim() : '';
  if (!text || text.length > 1000) badRequest({ text: 'Vui lòng nhập tin nhắn (1–1000 ký tự).' });
  const m = addMessage(c, ctx.user, 'text', text);
  return [201, { message: m, conversation: convRef(c) }];
}

function postBookingRequest(ctx) {
  const b = jsonBody(ctx);
  const errors = {};
  const pkg = isStr(b.packageId) ? packageById(b.packageId) : null;
  if (!isStr(b.shootType) || !b.shootType.trim()) errors.shootType = 'Chọn loại chụp.';
  else if (pkg && !pkg.service.shootTypes.includes(b.shootType)) errors.shootType = 'Loại chụp không thuộc dịch vụ của gói.';
  if (!pkg) errors.packageId = 'Chọn một gói có trong catalogue.';
  if (!isDate(b.date)) errors.date = 'Vui lòng chọn ngày chụp.';
  if (!isStr(b.shootStart) || !HHMM.test(b.shootStart)) errors.shootStart = 'Chọn giờ chụp dạng HH:MM.';
  const ex = extrasError(b.extras);
  if (ex) errors.extras = ex;
  if (b.note !== undefined && (!isStr(b.note) || b.note.length > 500)) errors.note = 'Ghi chú tối đa 500 ký tự.';
  priceFieldErrors(b, errors);
  if (Object.keys(errors).length) badRequest(errors);

  const extras = b.extras || [];
  const note = b.note || '';
  let c = db.conversations.find((x) => x.customerId === ctx.user.id);
  if (!c) {
    c = { id: `c-${ctx.user.id.slice(2)}`, customerId: ctx.user.id, note: null, status: 'Chưa trả lời', bookingId: null, messages: [] };
    db.conversations.push(c);
  }
  const request = {
    id: `br-${++counters.request}`, shootType: b.shootType, packageId: pkg.id, packageName: pkg.name, date: b.date, shootStart: b.shootStart,
    makeupStart: extras.includes('makeup') ? toHHMM(toMin(b.shootStart) - 60) : null, extras, note,
  };
  const m = addMessage(c, ctx.user, 'request', note, { request });
  return [201, { message: m, conversation: convRef(c) }];
}

// ------------------------------------------------------------------ handlers: 04 schedule

function getSchedule(ctx) {
  const date = ctx.query.get('date');
  if (!isDate(date)) badRequest({ date: 'Chọn ngày dạng YYYY-MM-DD.' });
  const blocks = db.busy.filter((b) => b.date === date).sort((a, b) => a.start.localeCompare(b.start));
  const busyOf = (pred) => blocks.filter(pred).map(({ start, end, label, bookingId }) => ({ start, end, label, bookingId }));
  return [200, {
    date,
    openingHours: db.settings.openingHours,
    staff: staffList().map((s) => ({ id: s.id, name: s.name, skill: s.skill, skillName: s.skillName, busy: busyOf((b) => b.staffId === s.id) })),
    rooms: db.rooms.map((r) => ({ id: r.id, name: r.name, busy: busyOf((b) => b.roomId === r.id) })),
  }];
}

function checkSchedule(ctx) {
  const slot = parseSlot(jsonBody(ctx));
  const reasons = clashReasons(slot, slot.shootStart);
  return [200, { clash: reasons.length > 0, reasons, suggestions: reasons.length ? suggestionsFor(slot) : [] }];
}

// ------------------------------------------------------------------ handlers: 05 proposals

function postProposal(ctx) {
  const c = conversation(ctx.params.id);
  if (!c) notFound('Không tìm thấy hội thoại.');
  const slot = parseSlot(jsonBody(ctx));
  const reasons = clashReasons(slot, slot.shootStart);
  if (reasons.length) conflict(`Giờ ${slot.shootStart} bị trùng lịch: ${reasons.join(' ')}`, { reasons, suggestions: suggestionsFor(slot) });
  if (db.proposals.some((p) => p.conversationId === c.id && p.status === 'Chờ khách trả lời')) {
    conflict('Hội thoại này đang có một đề xuất chờ khách trả lời.');
  }
  const w = windowsAt(slot, slot.shootStart);
  const at = tick();
  clock -= 60_000; // the message below is sent at the same minute
  const proposal = {
    id: `p-${++counters.proposal}`, conversationId: c.id, status: 'Chờ khách trả lời', date: slot.date, shootStart: slot.shootStart,
    packageId: slot.pkg.id, packageName: slot.pkg.name, extras: slot.extras, makeup: w.makeup, shoot: w.shoot, createdAt: at, answeredAt: null,
  };
  db.proposals.push(proposal);
  const name = shortName(user(c.customerId).fullName);
  const text = `${slot.shootStart} còn lịch nha ${name}. ${w.makeup ? `Makeup ${w.makeup.start}–${w.makeup.end}, ` : ''}chụp ${w.shoot.start}–${w.shoot.end}. Bạn chốt giờ này không?`;
  const m = addMessage(c, ctx.user, 'proposal', text, { proposal }); // same object: later answers show in the chat
  return [201, { proposal, message: m, conversation: convRef(c) }];
}

function answerProposal(ctx) {
  const p = db.proposals.find((x) => x.id === ctx.params.id);
  if (!p) notFound('Không tìm thấy đề xuất.');
  const c = conversation(p.conversationId);
  if (c.customerId !== ctx.user.id) forbidden('Chỉ khách của hội thoại được trả lời đề xuất.');
  const b = jsonBody(ctx);
  if (!['accept', 'decline'].includes(b.answer)) badRequest({ answer: 'Chọn đồng ý hoặc từ chối.' });
  if (p.status !== 'Chờ khách trả lời') conflict('Đề xuất này đã được trả lời.');
  const text = b.answer === 'accept' ? `Dạ em chốt lịch ${p.shootStart} ạ.` : `Dạ giờ ${p.shootStart} em chưa sắp xếp được ạ.`;
  const m = addMessage(c, ctx.user, 'text', text);
  p.status = b.answer === 'accept' ? 'Đã đồng ý' : 'Đã từ chối';
  p.answeredAt = m.sentAt;
  if (b.answer === 'accept') c.status = 'Đã chốt lịch'; // PO #4; decline leaves it as it is
  return [200, { proposal: p, message: m, conversation: convRef(c) }];
}

// ------------------------------------------------------------------ handlers: 06 bookings

function postBooking(ctx) {
  const b = jsonBody(ctx);
  const errors = {};
  if (!isStr(b.conversationId) || !b.conversationId) errors.conversationId = 'Chọn hội thoại.';
  if (!isStr(b.proposalId) || !b.proposalId) errors.proposalId = 'Chọn đề xuất khách đã đồng ý.';
  const pkg = isStr(b.packageId) ? packageById(b.packageId) : null;
  if (!pkg) errors.packageId = 'Chọn một gói có trong catalogue.';
  if (!isStr(b.shootType) || !b.shootType) errors.shootType = 'Chọn loại chụp.';
  else if (pkg && !pkg.service.shootTypes.includes(b.shootType)) errors.shootType = 'Loại chụp không thuộc dịch vụ của gói.';
  const ex = extrasError(b.extras);
  if (ex) errors.extras = ex;
  priceFieldErrors(b, errors);
  if (Object.keys(errors).length) badRequest(errors);

  const c = conversation(b.conversationId);
  if (!c) notFound('Không tìm thấy hội thoại.');
  const p = db.proposals.find((x) => x.id === b.proposalId);
  if (!p) notFound('Không tìm thấy đề xuất.');
  if (p.conversationId !== c.id) conflict('Đề xuất không thuộc hội thoại này.');
  const open = db.bookings.find((x) => x.conversationId === c.id && x.status !== 'Đã hủy');
  if (open) conflict(`Hội thoại này đã có booking ${open.code}.`);
  if (db.bookings.some((x) => x.proposalId === p.id)) conflict('Đề xuất này đã được dùng cho một booking.');
  if (p.status !== 'Đã đồng ý') conflict('Khách chưa đồng ý giờ đề xuất.');
  const extras = b.extras || [];
  if (pkg.id !== p.packageId || [...extras].sort().join() !== [...p.extras].sort().join()) {
    conflict('Gói hoặc extras khác với đề xuất khách đã đồng ý.');
  }
  const max = Math.max(...db.bookings.map((x) => Number(x.code.slice(3))));
  const price = pkg.price;
  const deposit = Math.floor((price * 0.3) / 1000) * 1000;
  const cu = user(c.customerId);
  const bk = {
    code: `GS-${max + 1}`, status: 'Chờ cọc 30%', customer: { id: cu.id, name: cu.fullName }, conversationId: c.id,
    package: { id: pkg.id, name: pkg.name, durationMinutes: pkg.durationMinutes, editedPhotos: pkg.editedPhotos },
    shootType: b.shootType, extras, date: p.date, makeup: p.makeup, shoot: p.shoot,
    price, deposit, remainder: price - deposit, paid: 0,
    payments: { deposit: { amount: deposit, status: 'Chưa thanh toán' }, remainder: { amount: price - deposit, status: 'Chưa thanh toán' } },
    finalLink: null,
  };
  Object.defineProperty(bk, 'proposalId', { value: p.id, enumerable: false }); // kept, not sent
  db.bookings.push(bk);
  c.bookingId = bk.code;
  return [201, { booking: bk }];
}

const isOwner = (b, u) => b.customer.id === u.id;
const isAssigned = (b, u) => [b.makeup?.staff.id, b.shoot.staff.id].includes(u.id) || db.jobs.some((j) => j.bookingCode === b.code && j.staffId === u.id);

/** 404, then 403 unless the caller is an admin, the owner, or (when allowed) a staff member on it. */
function findBooking(ctx, { staff = false, message = 'Bạn không có quyền xem booking này.' } = {}) {
  const b = booking(ctx.params.code);
  if (!b) notFound(`Không tìm thấy booking ${ctx.params.code}.`);
  const u = ctx.user;
  const ok = u.role === 'admin' || (u.role === 'customer' && isOwner(b, u)) || (staff && u.role === 'staff' && isAssigned(b, u));
  if (!ok) forbidden(message);
  return b;
}

/** The slot of a booking, as parseSlot would give it (for re-checks). */
function slotOf(b) {
  return {
    date: b.date, shootStart: b.shoot.start, pkg: packageById(b.package.id), extras: b.extras, makeup: !!b.makeup,
    photographer: user(b.shoot.staff.id), makeupArtist: b.makeup ? user(b.makeup.staff.id) : null, room: room(b.shoot.room.id),
  };
}

const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);

/** Booking now Đã đặt lịch: hold people and room, assign the jobs, schedule the reminder. */
function holdSlot(b) {
  releaseSlot(b.code);
  const label = (what) => `${what} ${b.shootType} · ${b.code}`;
  if (b.makeup) db.busy.push({ date: b.date, staffId: b.makeup.staff.id, roomId: null, start: b.makeup.start, end: b.makeup.end, label: label('Makeup'), bookingId: b.code });
  db.busy.push({ date: b.date, staffId: b.shoot.staff.id, roomId: null, start: b.shoot.start, end: b.shoot.end, label: label('Chụp'), bookingId: b.code });
  db.busy.push({ date: b.date, staffId: null, roomId: b.shoot.room.id, start: b.shoot.start, end: b.shoot.end, label: b.code, bookingId: b.code });
  syncJobs(b);
  syncReminder(b);
}
function releaseSlot(code) {
  db.busy = db.busy.filter((x) => x.bookingId !== code);
}

function syncJobs(b) {
  const n = b.code.slice(3);
  const customer = { id: b.customer.id, name: b.customer.name };
  const want = [];
  if (b.makeup) want.push({ id: `j-${n}-makeup`, staffId: b.makeup.staff.id, kind: 'Makeup', date: b.date, start: b.makeup.start, end: b.makeup.end, place: 'Phòng makeup', note: `Makeup chụp ${lc(b.shootType)}.` });
  want.push({ id: `j-${n}-shoot`, staffId: b.shoot.staff.id, kind: 'Chụp ảnh', date: b.date, start: b.shoot.start, end: b.shoot.end, place: b.shoot.room.name, note: `Chụp ${lc(b.shootType)} — ${b.package.name}.` });
  want.push({ id: `j-${n}-edit`, staffId: b.shoot.staff.id, kind: 'Chỉnh ảnh', date: null, start: null, end: null, place: null, note: `Chỉnh ${b.package.editedPhotos} ảnh khách chọn, sau khi khách chọn ảnh.` });
  for (const w of want) {
    const j = db.jobs.find((x) => x.id === w.id);
    if (j) Object.assign(j, { staffId: w.staffId, date: w.date, start: w.start, end: w.end, place: w.place }); // keep note and status
    else db.jobs.push({ id: w.id, staffId: w.staffId, bookingCode: b.code, kind: w.kind, date: w.date, start: w.start, end: w.end, place: w.place, customer, note: w.note, status: 'Chưa bắt đầu' });
  }
  db.jobs = db.jobs.filter((j) => j.bookingCode !== b.code || want.some((w) => w.id === j.id));
}

function reminderTimes(b) {
  const first = b.makeup || b.shoot;
  const what = b.makeup ? 'Makeup' : 'Chụp ảnh';
  const at = Date.parse(`${b.date}T${first.start}:00+07:00`) - db.settings.reminderHoursBefore * 3600_000;
  return { milestone: `${what} ${first.start} · ${ddmmyyyy(b.date)}`, sendAt: iso(at) };
}
function syncReminder(b) {
  const r = db.reminders.find((x) => x.bookingCode === b.code);
  if (!r) db.reminders.push({ id: `r-${b.code}`, bookingCode: b.code, ...reminderTimes(b), channels: ['email', 'account'], emailStatus: 'Đã lên lịch' });
  else if (r.emailStatus === 'Đã lên lịch') Object.assign(r, reminderTimes(b));
}

function listBookings(ctx) {
  const list = db.bookings.filter((b) => ctx.user.role === 'admin' || isOwner(b, ctx.user)).sort((a, b) => a.code.localeCompare(b.code));
  return [200, { bookings: list }];
}

const getBooking = (ctx) => [200, { booking: findBooking(ctx, { staff: true }) }];

function patchBooking(ctx) {
  const b = findBooking(ctx);
  const body = jsonBody(ctx);
  const errors = {};
  priceFieldErrors(body, errors);
  const current = [b.makeup?.staff.id, b.shoot.staff.id].filter(Boolean);
  const slot = parseSlot({
    date: body.date, shootStart: body.shootStart, packageId: b.package.id, extras: b.extras,
    staffIds: body.staffIds === undefined ? current : body.staffIds, roomId: body.roomId === undefined ? b.shoot.room.id : body.roomId,
  }, errors);
  if (['Hoàn thành', 'Đã hủy'].includes(b.status)) conflict(`Booking ${b.code} đã ${b.status}, không đổi giờ được.`);
  const reasons = clashReasons(slot, slot.shootStart, b.code);
  if (reasons.length) conflict('Giờ mới bị trùng lịch.', { reasons, suggestions: suggestionsFor(slot, b.code) });
  const w = windowsAt(slot, slot.shootStart);
  Object.assign(b, { date: slot.date, makeup: w.makeup, shoot: w.shoot }); // PO #5: status stays
  if (b.status === 'Đã đặt lịch') holdSlot(b); // busy blocks, jobs and the reminder follow the new time
  return [200, { booking: b }];
}

function cancelBooking(ctx) {
  const b = findBooking(ctx);
  if (!['Chờ cọc 30%', 'Đã đặt lịch'].includes(b.status)) conflict(`Booking ${b.code} đã ${b.status}, không hủy được.`);
  b.status = 'Đã hủy'; // PO #3: paid and payments stay as they are
  releaseSlot(b.code);
  db.reminders = db.reminders.filter((r) => r.bookingCode !== b.code);
  db.jobs = db.jobs.filter((j) => j.bookingCode !== b.code);
  return [200, { booking: b }];
}

// ------------------------------------------------------------------ handlers: 07 payments

const KINDS = { deposit: 'cọc 30%', remainder: 'phần còn lại 70%' };
const hasSelection = (code) => (db.photos[code]?.selected.length || 0) > 0;

function createPayment(ctx) {
  const b = findBooking(ctx, { message: 'Bạn không có quyền thanh toán booking này.' });
  const body = jsonBody(ctx);
  const errors = {};
  if (!Object.keys(KINDS).includes(body.kind)) errors.kind = 'Chọn cọc 30% hoặc phần còn lại 70%.';
  priceFieldErrors(body, errors, ['amount']);
  if (Object.keys(errors).length) badRequest(errors);
  const kind = body.kind;
  if (['Đã hủy', 'Hoàn thành'].includes(b.status)) conflict(`Booking ${b.code} đã ${b.status}, không thanh toán được.`);
  if (b.payments[kind].status === 'Đã thanh toán') conflict(`Khoản ${KINDS[kind]} của ${b.code} đã được thanh toán.`);
  if (kind === 'deposit' && b.status !== 'Chờ cọc 30%') conflict(`Booking ${b.code} không còn chờ cọc.`);
  if (kind === 'remainder') {
    if (b.status !== 'Đã đặt lịch' || b.payments.deposit.status !== 'Đã thanh toán') conflict('Chỉ thanh toán phần còn lại sau khi đã cọc và booking Đã đặt lịch.');
    if (!hasSelection(b.code)) conflict('Bạn chưa chọn ảnh, chưa thanh toán được phần còn lại 70%.');
  }
  const p = { id: `PAY-${++counters.payment}`, bookingCode: b.code, kind, amount: b.payments[kind].amount, status: 'Chờ thanh toán' };
  db.payments.push(p);
  return [201, { payment: p, redirectUrl: `/test-payment/${p.id}` }];
}

/** 404, then 403 unless the caller owns the booking of the payment. */
function ownPayment(ctx) {
  const p = db.payments.find((x) => x.id === ctx.params.id);
  if (!p) notFound(`Không tìm thấy lần thanh toán ${ctx.params.id}.`);
  const b = booking(p.bookingCode);
  if (!isOwner(b, ctx.user)) forbidden('Bạn không có quyền xem lần thanh toán này.');
  return { p, b };
}

const getPayment = (ctx) => [200, { payment: ownPayment(ctx).p }];

function paymentResult(ctx) {
  const { p, b } = ownPayment(ctx);
  const body = jsonBody(ctx);
  if (!['success', 'failed'].includes(body.outcome)) badRequest({ outcome: 'Kết quả là success hoặc failed.' });
  if (p.status !== 'Chờ thanh toán') conflict(`Lần thanh toán ${p.id} đã có kết quả. Hãy tạo lần thanh toán mới.`);
  if (body.outcome === 'success' && (b.status === 'Đã hủy' || b.payments[p.kind].status === 'Đã thanh toán')) {
    conflict(b.status === 'Đã hủy' ? `Booking ${b.code} đã hủy.` : `Khoản ${KINDS[p.kind]} của ${b.code} đã được thanh toán.`);
  }
  let reason = null;
  let message;
  if (body.outcome === 'failed') {
    p.status = 'Thất bại'; // PO #7: the booking stays as it is
    message = p.kind === 'deposit' ? 'Thanh toán không thành công, booking vẫn chờ cọc.' : 'Thanh toán không thành công, booking vẫn chờ thanh toán 70%.';
  } else {
    p.status = 'Thành công';
    b.payments[p.kind].status = 'Đã thanh toán';
    b.paid += p.amount;
    if (p.kind === 'deposit') {
      const reasons = clashReasons(slotOf(b), b.shoot.start, b.code); // R4: re-check people and room
      if (reasons.length) {
        reason = `${reasons.join(' ')} Giờ này không còn trống.`; // PO #8: money recorded, booking still Chờ cọc 30%
        message = 'Thanh toán thành công nhưng giờ này không còn trống, booking vẫn chờ cọc. Studio sẽ liên hệ bạn.';
      } else {
        b.status = 'Đã đặt lịch';
        holdSlot(b);
        message = 'Thanh toán thành công. Lịch chụp đã được giữ.';
      }
    } else {
      message = 'Thanh toán thành công. Danh sách ảnh đã chọn được khoá.'; // PO #9; booking stays Đã đặt lịch
    }
  }
  return [200, { payment: p, booking: { code: b.code, status: b.status, payments: b.payments }, slotHeld: b.status === 'Đã đặt lịch', reason, message }];
}

// ------------------------------------------------------------------ handlers: 08 reminders

function listReminders(ctx) {
  const mine = new Set(db.bookings.filter((b) => isOwner(b, ctx.user)).map((b) => b.code));
  return [200, { reminders: db.reminders.filter((r) => mine.has(r.bookingCode)).sort((a, b) => a.sendAt.localeCompare(b.sendAt)) }];
}

// ------------------------------------------------------------------ handlers: 09 jobs

const KIND_ORDER = ['Makeup', 'Chụp ảnh', 'Chỉnh ảnh'];
const JOB_STATUSES = ['Chưa bắt đầu', 'Đang làm', 'Hoàn thành'];
const publicJob = ({ staffId, ...j }) => j;

function listJobs(ctx) {
  const list = db.jobs
    .filter((j) => j.staffId === ctx.user.id)
    .sort((a, b) => a.bookingCode.localeCompare(b.bookingCode) || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind));
  return [200, { jobs: list.map(publicJob) }];
}

function patchJob(ctx) {
  const j = db.jobs.find((x) => x.id === ctx.params.id);
  if (!j) notFound('Không tìm thấy việc.');
  if (j.staffId !== ctx.user.id) forbidden('Đây không phải việc được giao cho bạn.');
  const body = jsonBody(ctx);
  if (!JOB_STATUSES.includes(body.status)) badRequest({ status: 'Chọn Chưa bắt đầu, Đang làm hoặc Hoàn thành.' });
  j.status = body.status; // PO #2: the booking's status does not change
  const b = booking(j.bookingCode);
  return [200, { job: publicJob(j), booking: { code: b.code, status: b.status } }];
}

// ------------------------------------------------------------------ handlers: 10 photos

const MAX_PHOTO = 5 * 1024 * 1024;

/** multipart/form-data → [{name, filename, type, data}], read with Buffer only. null if not multipart. */
function parseMultipart(buf, contentType) {
  const m = /^multipart\/form-data;.*boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(contentType || '');
  if (!m) return null;
  const sep = Buffer.from(`--${m[1] || m[2]}`);
  const parts = [];
  let pos = buf.indexOf(sep);
  while (pos !== -1) {
    let start = pos + sep.length;
    if (buf.subarray(start, start + 2).toString() === '--') break; // closing boundary
    start += 2; // CRLF after the boundary
    const next = buf.indexOf(sep, start);
    if (next === -1) break;
    const part = buf.subarray(start, next - 2); // CRLF before the next boundary
    const headEnd = part.indexOf('\r\n\r\n');
    if (headEnd !== -1) {
      const head = part.subarray(0, headEnd).toString('utf8');
      const disp = /content-disposition:[^\r\n]*/i.exec(head)?.[0] || '';
      parts.push({
        name: /\bname="([^"]*)"/i.exec(disp)?.[1],
        filename: /\bfilename="([^"]*)"/i.exec(disp)?.[1] ?? null,
        type: (/content-type:\s*([^\r\n;]+)/i.exec(head)?.[1] || '').trim().toLowerCase(),
        data: part.subarray(headEnd + 4),
      });
    }
    pos = next;
  }
  return parts;
}

const galleryOf = (code) => (db.photos[code] ||= { selected: [], photos: [] });
const isLocked = (b) => b.payments.remainder.status === 'Đã thanh toán';

function uploadPhoto(ctx) {
  const b = booking(ctx.params.code);
  if (!b) notFound(`Không tìm thấy booking ${ctx.params.code}.`);
  if (!isAssigned(b, ctx.user)) forbidden('Bạn không được giao trong booking này.');
  const parts = parseMultipart(ctx.raw, ctx.req.headers['content-type']);
  const file = parts?.find((p) => p.name === 'file' && p.filename !== null);
  const errors = {};
  if (!file) errors.file = 'Vui lòng chọn một ảnh.';
  else if (!['image/jpeg', 'image/png'].includes(file.type)) errors.file = 'Chỉ nhận ảnh JPEG hoặc PNG.';
  else if (file.data.length > MAX_PHOTO) errors.file = 'Ảnh tối đa 5 MB.';
  const altPart = parts?.find((p) => p.name === 'alt' && p.filename === null);
  const alt = altPart ? altPart.data.toString('utf8').trim() : '';
  if (alt.length > 200) errors.alt = 'Mô tả ảnh tối đa 200 ký tự.';
  if (Object.keys(errors).length) badRequest(errors);
  if (b.status !== 'Đã đặt lịch') conflict(`Booking ${b.code} không ở trạng thái Đã đặt lịch.`);
  const g = galleryOf(b.code);
  const id = `p-${String(g.photos.length + 1).padStart(2, '0')}`;
  const photo = { id, url: '/illustrations/previews/placeholder.svg', alt: alt || `Ảnh xem trước ${id}` }; // the file itself is not kept
  g.photos.push(photo);
  return [201, { photo }];
}

function getPhotos(ctx) {
  const b = findBooking(ctx, { staff: true, message: 'Bạn không có quyền xem ảnh của booking này.' });
  const g = galleryOf(b.code);
  return [200, { limit: b.package.editedPhotos, selected: g.selected, locked: isLocked(b), photos: g.photos }];
}

function putSelection(ctx) {
  const b = findBooking(ctx, { message: 'Bạn không có quyền chọn ảnh của booking này.' });
  const g = galleryOf(b.code);
  const limit = b.package.editedPhotos;
  const ids = jsonBody(ctx).photoIds;
  let err = null;
  if (!Array.isArray(ids) || !ids.length || ids.some((x) => !isStr(x))) err = `Chọn từ 1 đến ${limit} ảnh.`;
  else if (ids.length > limit) err = `Chọn tối đa ${limit} ảnh (bạn đã chọn ${ids.length}).`;
  else if (new Set(ids).size !== ids.length) err = 'Mỗi ảnh chỉ chọn một lần.';
  else if (ids.some((id) => !g.photos.some((p) => p.id === id))) err = 'Có ảnh không thuộc booking này.';
  if (err) badRequest({ photoIds: err });
  if (isLocked(b)) conflict('Bạn đã thanh toán phần còn lại, danh sách ảnh đã khoá.'); // PO #9
  if (b.status !== 'Đã đặt lịch') conflict(`Booking ${b.code} không ở trạng thái Đã đặt lịch.`);
  g.selected = [...ids];
  return [200, { limit, selected: g.selected, locked: isLocked(b) }];
}

function putFinalLink(ctx) {
  const b = findBooking(ctx);
  const { url } = jsonBody(ctx);
  let ok = isStr(url) && url.startsWith('https://') && url.length <= 500;
  if (ok) { try { new URL(url); } catch { ok = false; } }
  if (!ok) badRequest({ url: 'Link phải bắt đầu bằng https://' });
  if (b.status === 'Đã hủy') conflict(`Booking ${b.code} đã hủy.`);
  b.finalLink = url;
  return [200, { booking: b }];
}

function receivePhotos(ctx) {
  const b = findBooking(ctx, { message: 'Bạn không có quyền nhận ảnh của booking này.' });
  if (['Hoàn thành', 'Đã hủy'].includes(b.status)) conflict(`Booking ${b.code} đã ${b.status}.`);
  const missing = [];
  if (b.payments.remainder.status !== 'Đã thanh toán') missing.push('chưa thanh toán phần còn lại 70%');
  if (!b.finalLink) missing.push('studio chưa thêm link file hoàn thiện');
  if (missing.length) conflict(`Chưa nhận ảnh được: ${missing.join(' và ')}.`);
  b.status = 'Hoàn thành';
  const c = conversation(b.conversationId);
  c.status = 'Hoàn thành'; // PO #4
  return [200, { booking: b, conversation: convRef(c) }];
}

// ------------------------------------------------------------------ handlers: 11 admin

const publicAdmin = (u) => ({ id: u.id, name: u.name, email: u.email, createdAt: u.createdAt });

function listAdmins() {
  const list = db.users.filter((u) => u.role === 'admin').sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return [200, { admins: list.map(publicAdmin) }];
}

function createAdmin(ctx) {
  const b = jsonBody(ctx);
  const errors = {};
  const name = isStr(b.name) ? b.name.trim() : '';
  if (!name || name.length > 100) errors.name = 'Vui lòng nhập tên (1–100 ký tự).';
  const email = isStr(b.email) ? b.email.trim().toLowerCase() : '';
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Email không đúng định dạng.';
  if (!isStr(b.password) || b.password.length < 8) errors.password = 'Mật khẩu tối thiểu 8 ký tự.';
  else if (b.password.length > 128) errors.password = 'Mật khẩu tối đa 128 ký tự.';
  if (Object.keys(errors).length) badRequest(errors);
  if (db.users.some((u) => u.email && u.email.toLowerCase() === email)) conflict(`Email ${email} đã có tài khoản.`);
  let id = `u-${email.split('@')[0].replace(/[^a-z0-9-]/g, '-')}`;
  for (let i = 2; user(id); i++) id = `${id.replace(/-\d+$/, '')}-${i}`;
  const u = { id, name, fullName: name, role: 'admin', email, password: b.password, createdAt: tick() };
  db.users.push(u); // can sign in right away
  return [201, { admin: publicAdmin(u) }];
}

const getSettings = () => [200, db.settings];

function putSettings(ctx) {
  const b = jsonBody(ctx);
  const errors = {};
  const oh = b.openingHours;
  if (!oh || typeof oh !== 'object' || Array.isArray(oh) || !isStr(oh.open) || !isStr(oh.close) || !HHMM.test(oh.open) || !HHMM.test(oh.close)) {
    errors.openingHours = 'Nhập giờ mở và đóng cửa dạng HH:MM.';
  } else if (toMin(oh.close) <= toMin(oh.open)) errors.openingHours = 'Giờ đóng cửa phải sau giờ mở cửa.';
  const h = b.reminderHoursBefore;
  if (!Number.isInteger(h) || h < 1 || h > 168) errors.reminderHoursBefore = 'Nhập số giờ từ 1 đến 168.';
  if (Object.keys(errors).length) badRequest(errors);
  db.settings = { openingHours: { open: oh.open, close: oh.close }, reminderHoursBefore: h };
  for (const r of db.reminders) if (r.emailStatus === 'Đã lên lịch') Object.assign(r, reminderTimes(booking(r.bookingCode)));
  return [200, db.settings];
}

// ------------------------------------------------------------------ routes (docs/api/README.md, mục 6)

const PUBLIC = null;
const ALL = ['customer', 'admin', 'staff', 'superadmin'];
const routes = [
  // method, path template, roles that may call it (null = no sign-in), handler
  ['POST', '/api/auth/login', PUBLIC, login],
  ['GET', '/api/auth/me', ALL, me],
  ['GET', '/api/catalogue', PUBLIC, getCatalogue],
  ['GET', '/api/conversations', ['customer', 'admin'], listConversations],
  ['GET', '/api/conversations/:id', ['customer', 'admin'], getConversation],
  ['POST', '/api/conversations/:id/messages', ['customer', 'admin'], postMessage],
  ['POST', '/api/booking-requests', ['customer'], postBookingRequest],
  ['GET', '/api/schedule', ['admin'], getSchedule],
  ['POST', '/api/schedule/check', ['admin'], checkSchedule],
  ['POST', '/api/conversations/:id/proposals', ['admin'], postProposal],
  ['POST', '/api/proposals/:id/answer', ['customer'], answerProposal],
  ['POST', '/api/bookings', ['admin'], postBooking],
  ['GET', '/api/bookings', ['customer', 'admin'], listBookings],
  ['GET', '/api/bookings/:code', ['customer', 'admin', 'staff'], getBooking],
  ['PATCH', '/api/bookings/:code', ['admin'], patchBooking],
  ['POST', '/api/bookings/:code/cancel', ['admin'], cancelBooking],
  ['POST', '/api/bookings/:code/payments', ['customer'], createPayment],
  ['GET', '/api/payments/:id', ['customer'], getPayment],
  ['POST', '/api/payments/:id/result', ['customer'], paymentResult],
  ['GET', '/api/reminders', ['customer'], listReminders],
  ['GET', '/api/jobs', ['staff'], listJobs],
  ['PATCH', '/api/jobs/:id', ['staff'], patchJob],
  ['POST', '/api/bookings/:code/photos', ['staff'], uploadPhoto],
  ['GET', '/api/bookings/:code/photos', ['customer', 'admin', 'staff'], getPhotos],
  ['PUT', '/api/bookings/:code/selection', ['customer'], putSelection],
  ['PUT', '/api/bookings/:code/final-link', ['admin'], putFinalLink],
  ['POST', '/api/bookings/:code/receive', ['customer'], receivePhotos],
  ['GET', '/api/admins', ['superadmin'], listAdmins],
  ['POST', '/api/admins', ['superadmin'], createAdmin],
  ['GET', '/api/settings', ['superadmin'], getSettings],
  ['PUT', '/api/settings', ['superadmin'], putSettings],
].map(([method, template, roles, handler]) => {
  const names = [];
  const re = new RegExp('^' + template.replace(/:(\w+)/g, (_, n) => { names.push(n); return '([^/]+)'; }) + '/?$');
  return { method, template, roles, handler, re, names };
});

function match(method, pathname) {
  for (const r of routes) {
    const m = r.method === method && pathname.match(r.re);
    if (m) return { route: r, params: Object.fromEntries(r.names.map((n, i) => [n, decodeURIComponent(m[i + 1])])) };
  }
  return null;
}

// ------------------------------------------------------------------ server

async function handle(req) {
  const url = new URL(req.url, 'http://localhost');
  const isLogin = req.method === 'POST' && url.pathname.replace(/\/$/, '') === '/api/auth/login';
  if (MODE === 'error' && !isLogin) fail(500, 'SERVER', 'Lỗi máy chủ (MOCK_MODE=error). Hãy thử lại.');
  const found = match(req.method, url.pathname);
  if (!found) notFound(`Không có ${req.method} ${url.pathname}.`);
  const { route, params } = found;
  const ctx = { req, params, query: url.searchParams, raw: await readBody(req), user: null };
  if (route.roles) {
    ctx.user = caller(req);
    if (!ctx.user) fail(401, 'UNAUTHENTICATED', 'Vui lòng đăng nhập.');
    if (!route.roles.includes(ctx.user.role)) forbidden(forbiddenMessage(route));
  }
  return route.handler(ctx);
}

function forbiddenMessage(route) {
  const t = route.template;
  if (t.startsWith('/api/schedule')) return 'Chỉ Admin được kiểm tra lịch.';
  if (t === '/api/proposals/:id/answer') return 'Chỉ khách của hội thoại được trả lời đề xuất.';
  if (t === '/api/reminders') return 'Chỉ khách có nhắc lịch.';
  if (t.startsWith('/api/jobs')) return 'Chỉ nhân viên xem được việc được giao.';
  if (t.startsWith('/api/admins')) return 'Chỉ Superadmin quản lý tài khoản Admin.';
  if (t.endsWith('/cancel')) return 'Chỉ Admin được hủy booking. Bạn hãy nhắn studio trong chat.';
  return 'Bạn không có quyền thực hiện thao tác này.';
}

const server = http.createServer(async (req, res) => {
  let status, body;
  try {
    [status, body] = await handle(req);
  } catch (e) {
    if (e instanceof ApiError) {
      status = e.status;
      body = { error: { code: e.code || STATUS_CODE[e.status], message: e.message, fields: e.fields || {}, ...e.extra } };
    } else {
      console.error(e);
      status = 500;
      body = { error: { code: 'SERVER', message: 'Lỗi máy chủ.', fields: {} } };
    }
  }
  const out = JSON.stringify(applyMode(status, body));
  setTimeout(() => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(out);
    console.log(`${req.method} ${new URL(req.url, 'http://localhost').pathname} ${status}`);
  }, DELAY);
});

server.listen(PORT, () => console.log(`GradStudio mock on http://localhost:${PORT} (MOCK_MODE=${MODE})`));
