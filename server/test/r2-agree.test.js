// R2 — booking chỉ sau khi khách đồng ý (docs/api/05-proposals.md, docs/api/06-bookings.md POST /api/bookings;
// PO PA#4 A2, A3, B3, C5, C11; rubric R2).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, resetDb, closeDb, login } from './helpers.js';

after(closeDb);

const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

// --- Giá trị của các ví dụ trong 05-proposals.md và 06-bookings.md --------------------------------

const MAI = { id: 'u-mai', name: 'Mai' };
const TUAN = { id: 'u-tuan', name: 'Tuấn' };
const ROOM_B = { id: 'room-b', name: 'Phòng B' };
const THAO = { id: 'u-thao', name: 'Thảo', role: 'admin' };
const LINH = { id: 'u-linh', name: 'Nguyễn Thùy Linh', role: 'customer' };

/** Body slot: 24/10/2026, Gói Tốt nghiệp Premium, makeup, Mai + Tuấn, Phòng B. */
const slot = (shootStart) => ({
  date: '2026-10-24', shootStart, packageId: 'pkg-tn-premium', extras: ['makeup'], staffIds: ['u-mai', 'u-tuan'], roomId: 'room-b',
});

/** Body POST /api/bookings của ví dụ, theo đề xuất proposalId. */
const bookingBody = (proposalId, extra = {}) => ({
  conversationId: 'c-linh', proposalId, packageId: 'pkg-tn-premium', shootType: 'Tốt nghiệp cá nhân', extras: ['makeup'],
  makeupStaffId: 'u-mai', shootStaffId: 'u-tuan', editStaffId: 'u-tuan', roomId: 'room-b', ...extra,
});

/** Đối tượng proposal (trừ createdAt, answeredAt) khi chụp bắt đầu shootStart (makeup 60 phút trước, chụp 120 phút). */
const proposal = (id, status, makeupStart, shootStart, shootEnd) => ({
  id, conversationId: 'c-linh', status, date: '2026-10-24', shootStart,
  packageId: 'pkg-tn-premium', packageName: 'Gói Tốt nghiệp Premium', extras: ['makeup'],
  makeup: { start: makeupStart, end: shootStart, staff: MAI },
  shoot: { start: shootStart, end: shootEnd, staff: TUAN, room: ROOM_B },
});

/** booking GS-1024 của ví dụ, với giờ của đề xuất đã dùng. */
const gs1024 = (makeupStart, shootStart, shootEnd) => ({
  code: 'GS-1024', status: 'Chờ cọc 30%',
  customer: { id: 'u-linh', name: 'Nguyễn Thùy Linh' }, conversationId: 'c-linh',
  package: { id: 'pkg-tn-premium', name: 'Gói Tốt nghiệp Premium', durationMinutes: 120, editedPhotos: 30 },
  shootType: 'Tốt nghiệp cá nhân', extras: ['makeup'], date: '2026-10-24',
  makeup: { start: makeupStart, end: shootStart, staff: MAI },
  shoot: { start: shootStart, end: shootEnd, staff: TUAN, room: ROOM_B },
  price: 1800000, deposit: 540000, remainder: 1260000, paid: 0,
  payments: { deposit: { amount: 540000, status: 'Chưa thanh toán' }, remainder: { amount: 1260000, status: 'Chưa thanh toán' } },
  finalLink: null,
});

const NOT_AGREED = { error: { code: 'CONFLICT', message: 'Khách chưa đồng ý giờ đề xuất.', fields: {} } };
const REPLACED = { error: { code: 'CONFLICT', message: 'Đề xuất này đã được thay bằng đề xuất mới.', fields: {} } };
const HAS_BOOKING = { error: { code: 'CONFLICT', message: 'Hội thoại đã có booking, không gửi đề xuất mới được.', fields: {} } };

// --- Trợ giúp trong file ------------------------------------------------------------------------

function as(token) {
  return {
    get: (url) => api().get(url).set('Authorization', `Bearer ${token}`),
    post: (url, body) => api().post(url).set('Authorization', `Bearer ${token}`).send(body),
  };
}

function expectStatus(res, status) {
  assert.equal(res.status, status, `${res.req?.method} ${res.req?.path}: ${res.status} ${JSON.stringify(res.body)}`);
}

/** Bỏ các thời điểm máy chủ tạo (đã kiểm dạng ISO) để so phần còn lại với ví dụ. */
function withoutTimes(p) {
  const { createdAt, answeredAt, ...rest } = p;
  assert.match(createdAt, ISO_WITH_ZONE);
  if (answeredAt !== null) assert.match(answeredAt, ISO_WITH_ZONE);
  return rest;
}

async function propose(thao, shootStart, conversationId = 'c-linh') {
  return thao.post(`/api/conversations/${conversationId}/proposals`, slot(shootStart));
}

async function answer(linh, proposalId, value) {
  return linh.post(`/api/proposals/${proposalId}/answer`, { answer: value });
}

/** Trạng thái hiện tại của các đề xuất trong c-linh, theo thứ tự tin. */
async function proposalStatuses(thao) {
  const res = await thao.get('/api/conversations/c-linh');
  expectStatus(res, 200);
  return Object.fromEntries(
    res.body.conversation.messages.filter((m) => m.type === 'proposal').map((m) => [m.proposal.id, m.proposal.status]),
  );
}

async function conversation(thao, id = 'c-linh') {
  const res = await thao.get(`/api/conversations/${id}`);
  expectStatus(res, 200);
  return res.body.conversation;
}

// --- Test ---------------------------------------------------------------------------------------

test('R2 booking is refused before agreement', async () => {
  await resetDb();
  const thao = as(await login('thao'));

  const created = await propose(thao, '14:00');
  expectStatus(created, 201);
  assert.equal(created.body.proposal.answeredAt, null);
  assert.deepEqual(withoutTimes(created.body.proposal), proposal('p-1', 'Chờ khách trả lời', '13:00', '14:00', '16:00'));
  const { sentAt, proposal: inMessage, ...message } = created.body.message;
  assert.match(sentAt, ISO_WITH_ZONE);
  assert.deepEqual(message, {
    id: 'm-linh-3', type: 'proposal', from: THAO,
    text: '14:00 còn lịch nha Linh. Makeup 13:00–14:00, chụp 14:00–16:00. Bạn chốt giờ này không?',
    request: null,
  });
  assert.deepEqual(inMessage, created.body.proposal);
  assert.equal(created.body.conversation.id, 'c-linh');
  assert.equal(created.body.conversation.status, 'Đang tư vấn');

  // Khách chưa trả lời → không tạo booking được.
  const refused = await thao.post('/api/bookings', bookingBody('p-1'));
  expectStatus(refused, 409);
  assert.deepEqual(refused.body, NOT_AGREED);

  const c = await conversation(thao);
  assert.equal(c.bookingId, null);
  assert.equal(c.status, 'Đang tư vấn');
});

test('R2 booking after agreement', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));

  expectStatus(await propose(thao, '14:00'), 201);

  const accepted = await answer(linh, 'p-1', 'accept');
  expectStatus(accepted, 200);
  assert.match(accepted.body.proposal.answeredAt, ISO_WITH_ZONE);
  assert.deepEqual(withoutTimes(accepted.body.proposal), proposal('p-1', 'Đã đồng ý', '13:00', '14:00', '16:00'));
  const { sentAt, ...message } = accepted.body.message;
  assert.match(sentAt, ISO_WITH_ZONE);
  assert.deepEqual(message, { id: 'm-linh-4', type: 'text', from: LINH, text: 'Dạ em chốt lịch 14:00 ạ.', request: null, proposal: null });
  assert.equal(accepted.body.conversation.status, 'Đã chốt lịch');

  const created = await thao.post('/api/bookings', bookingBody('p-1'));
  expectStatus(created, 201);
  assert.deepEqual(created.body, { booking: gs1024('13:00', '14:00', '16:00') });

  // Hội thoại giữ Đã chốt lịch, gắn GS-1024.
  const c = await conversation(thao);
  assert.equal(c.status, 'Đã chốt lịch');
  assert.equal(c.bookingId, 'GS-1024');

  // Tạo lần hai → 409.
  const again = await thao.post('/api/bookings', bookingBody('p-1'));
  expectStatus(again, 409);
  assert.deepEqual(again.body, { error: { code: 'CONFLICT', message: 'Hội thoại này đã có booking GS-1024.', fields: {} } });

  // Khách không tạo booking.
  const byCustomer = await linh.post('/api/bookings', bookingBody('p-1'));
  expectStatus(byCustomer, 403);
  assert.equal(byCustomer.body.error.code, 'FORBIDDEN');
  assert.deepEqual(byCustomer.body.error.fields, {});
});

test('R2 people and room must match the proposal', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));

  expectStatus(await propose(thao, '14:00'), 201);
  expectStatus(await answer(linh, 'p-1', 'accept'), 200);

  // Thợ chụp khác người khách đã đồng ý → 409.
  const otherPhotographer = await thao.post('/api/bookings', bookingBody('p-1', { shootStaffId: 'u-ha' }));
  expectStatus(otherPhotographer, 409);
  assert.equal(otherPhotographer.body.error.code, 'CONFLICT');
  assert.deepEqual(otherPhotographer.body.error.fields, {});

  // Người chỉnh ảnh phải là thợ chụp (C11): Mai là nhân viên makeup → 400 fields.editStaffId.
  const makeupAsEditor = await thao.post('/api/bookings', bookingBody('p-1', { editStaffId: 'u-mai' }));
  expectStatus(makeupAsEditor, 400);
  assert.equal(makeupAsEditor.body.error.code, 'VALIDATION');
  assert.deepEqual(Object.keys(makeupAsEditor.body.error.fields), ['editStaffId']);
  assert.equal(typeof makeupAsEditor.body.error.fields.editStaffId, 'string');

  // Người chỉnh ảnh là thợ chụp bất kỳ (Hà) → 201; hai lần bị từ chối không tạo gì (mã vẫn là GS-1024).
  const ok = await thao.post('/api/bookings', bookingBody('p-1', { editStaffId: 'u-ha' }));
  expectStatus(ok, 201);
  assert.deepEqual(ok.body, { booking: gs1024('13:00', '14:00', '16:00') });
});

test('R2 newer proposal replaces older', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));

  expectStatus(await propose(thao, '14:00'), 201);
  const p2 = await propose(thao, '15:00');
  expectStatus(p2, 201);
  assert.deepEqual(withoutTimes(p2.body.proposal), proposal('p-2', 'Chờ khách trả lời', '14:00', '15:00', '17:00'));
  assert.equal(p2.body.message.id, 'm-linh-4');
  assert.equal(p2.body.conversation.status, 'Đang tư vấn');
  assert.deepEqual(await proposalStatuses(thao), { 'p-1': 'Đã thay thế', 'p-2': 'Chờ khách trả lời' });

  // Chỉ đề xuất mới nhất trả lời được (B3).
  const old = await answer(linh, 'p-1', 'accept');
  expectStatus(old, 409);
  assert.deepEqual(old.body, REPLACED);

  // Khách từ chối p-2 → hội thoại giữ Đang tư vấn (A3).
  const declined = await answer(linh, 'p-2', 'decline');
  expectStatus(declined, 200);
  assert.equal(declined.body.proposal.status, 'Đã từ chối');
  assert.match(declined.body.proposal.answeredAt, ISO_WITH_ZONE);
  assert.equal(declined.body.message.text, 'Dạ giờ 15:00 em chưa sắp xếp được ạ.');
  assert.deepEqual(declined.body.message.from, LINH);
  assert.equal(declined.body.conversation.status, 'Đang tư vấn');
  assert.equal((await conversation(thao)).status, 'Đang tư vấn');

  // Admin đề xuất tiếp (không giới hạn số lần); đề xuất Đã từ chối giữ nguyên (B3).
  expectStatus(await propose(thao, '16:00'), 201);
  assert.deepEqual(await proposalStatuses(thao), { 'p-1': 'Đã thay thế', 'p-2': 'Đã từ chối', 'p-3': 'Chờ khách trả lời' });
});

test('R2 new proposal after agreement without booking', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));

  expectStatus(await propose(thao, '14:00'), 201);
  expectStatus(await answer(linh, 'p-1', 'accept'), 200);
  assert.equal((await conversation(thao)).status, 'Đã chốt lịch');

  // Đề xuất mới trước khi tạo booking: p-1 Đã thay thế, c-linh về Đang tư vấn (C5).
  const p2 = await propose(thao, '15:00');
  expectStatus(p2, 201);
  assert.equal(p2.body.proposal.id, 'p-2');
  assert.equal(p2.body.conversation.status, 'Đang tư vấn');
  assert.equal((await conversation(thao)).status, 'Đang tư vấn');
  assert.deepEqual(await proposalStatuses(thao), { 'p-1': 'Đã thay thế', 'p-2': 'Chờ khách trả lời' });

  // Không tạo booking theo giờ đã đồng ý trước đó.
  const byOld = await thao.post('/api/bookings', bookingBody('p-1'));
  expectStatus(byOld, 409);
  assert.deepEqual(byOld.body, NOT_AGREED);

  // Khách đồng ý p-2 → tạo booking theo p-2 với giờ 15:00.
  expectStatus(await answer(linh, 'p-2', 'accept'), 200);
  const created = await thao.post('/api/bookings', bookingBody('p-2'));
  expectStatus(created, 201);
  assert.deepEqual(created.body, { booking: gs1024('14:00', '15:00', '17:00') });
});

test('R2 one booking per conversation', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));

  expectStatus(await propose(thao, '14:00'), 201);
  expectStatus(await answer(linh, 'p-1', 'accept'), 200);
  expectStatus(await thao.post('/api/bookings', bookingBody('p-1')), 201);

  // c-linh đã có GS-1024 → không nhận đề xuất mới (A2).
  const more = await propose(thao, '15:00');
  expectStatus(more, 409);
  assert.deepEqual(more.body, HAS_BOOKING);

  // c-bao đã có GS-1023 trong dữ liệu ban đầu (ví dụ của 05-proposals.md).
  const bao = await propose(thao, '15:00', 'c-bao');
  expectStatus(bao, 409);
  assert.deepEqual(bao.body, HAS_BOOKING);

  // Không có gì đổi: c-linh vẫn Đã chốt lịch, gắn GS-1024, p-1 vẫn Đã đồng ý, không có p-2.
  const c = await conversation(thao);
  assert.equal(c.status, 'Đã chốt lịch');
  assert.equal(c.bookingId, 'GS-1024');
  assert.deepEqual(await proposalStatuses(thao), { 'p-1': 'Đã đồng ý' });
});
