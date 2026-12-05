// R3 (máy chủ quyết định tiền), R7 (đổi giờ, hủy), S4 (booking thuộc khách của nó) — docs/api/06-bookings.md;
// PO PA#3 số 3, 5, 6; PO PA#4 C1, C7; rubric R3, R7, S4.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, resetDb, closeDb, login } from './helpers.js';

after(closeDb);

// --- Giá trị của các ví dụ trong 06-bookings.md --------------------------------------------------

const MAI = { id: 'u-mai', name: 'Mai' };
const TUAN = { id: 'u-tuan', name: 'Tuấn' };
const HA = { id: 'u-ha', name: 'Hà' };
const ROOM_A = { id: 'room-a', name: 'Phòng A' };
const ROOM_B = { id: 'room-b', name: 'Phòng B' };
const PREMIUM = { id: 'pkg-tn-premium', name: 'Gói Tốt nghiệp Premium', durationMinutes: 120, editedPhotos: 30 };
const CV = { id: 'pkg-cv-co-ban', name: 'Gói Chân dung CV', durationMinutes: 60, editedPhotos: 5 };
const KY_YEU = { id: 'pkg-ky-yeu-lop', name: 'Gói Kỷ yếu lớp · 35 học sinh', durationMinutes: 120, editedPhotos: 30 };

const payments = (deposit, depositStatus, remainder, remainderStatus) => ({
  deposit: { amount: deposit, status: depositStatus }, remainder: { amount: remainder, status: remainderStatus },
});
const UNPAID = 'Chưa thanh toán';
const PAID = 'Đã thanh toán';

const GS_1020 = {
  code: 'GS-1020', status: 'Đã đặt lịch',
  customer: { id: 'u-bao', name: 'Hồ Gia Bảo' }, conversationId: 'c-bao-cv',
  package: CV, shootType: 'Chân dung CV', extras: [], date: '2026-10-17',
  makeup: null,
  shoot: { start: '09:00', end: '10:00', staff: HA, room: ROOM_A },
  price: 690000, deposit: 207000, remainder: 483000, paid: 690000,
  payments: payments(207000, PAID, 483000, PAID),
  finalLink: null,
};
const GS_1021 = {
  code: 'GS-1021', status: 'Hoàn thành',
  customer: { id: 'u-hoanganh', name: 'Phạm Hoàng Anh' }, conversationId: 'c-hoanganh',
  package: CV, shootType: 'Chân dung CV', extras: [], date: '2026-10-03',
  makeup: null,
  shoot: { start: '09:00', end: '10:00', staff: HA, room: ROOM_A },
  price: 690000, deposit: 207000, remainder: 483000, paid: 690000,
  payments: payments(207000, PAID, 483000, PAID),
  finalLink: 'https://files.gradstudio.test/GS-1021',
};
const GS_1022 = {
  code: 'GS-1022', status: 'Chờ cọc 30%',
  customer: { id: 'u-trang', name: 'Đỗ Thu Trang' }, conversationId: 'c-trang',
  package: PREMIUM, shootType: 'Tốt nghiệp cá nhân', extras: ['makeup'], date: '2026-10-25',
  makeup: { start: '09:00', end: '10:00', staff: MAI },
  shoot: { start: '10:00', end: '12:00', staff: HA, room: ROOM_A },
  price: 1800000, deposit: 540000, remainder: 1260000, paid: 0,
  payments: payments(540000, UNPAID, 1260000, UNPAID),
  finalLink: null,
};
const GS_1023 = {
  code: 'GS-1023', status: 'Đã đặt lịch',
  customer: { id: 'u-bao', name: 'Hồ Gia Bảo' }, conversationId: 'c-bao',
  package: KY_YEU, shootType: 'Kỷ yếu lớp', extras: ['makeup'], date: '2026-10-24',
  makeup: { start: '08:00', end: '12:00', staff: MAI },
  shoot: { start: '10:00', end: '12:00', staff: TUAN, room: ROOM_A },
  price: 12250000, deposit: 3675000, remainder: 8575000, paid: 3675000,
  payments: payments(3675000, PAID, 8575000, UNPAID),
  finalLink: null,
};
const GS_1024 = {
  code: 'GS-1024', status: 'Chờ cọc 30%',
  customer: { id: 'u-linh', name: 'Nguyễn Thùy Linh' }, conversationId: 'c-linh',
  package: PREMIUM, shootType: 'Tốt nghiệp cá nhân', extras: ['makeup'], date: '2026-10-24',
  makeup: { start: '13:00', end: '14:00', staff: MAI },
  shoot: { start: '14:00', end: '16:00', staff: TUAN, room: ROOM_B },
  price: 1800000, deposit: 540000, remainder: 1260000, paid: 0,
  payments: payments(540000, UNPAID, 1260000, UNPAID),
  finalLink: null,
};

const CREATE_GS_1024 = {
  conversationId: 'c-linh', proposalId: 'p-1', packageId: 'pkg-tn-premium', shootType: 'Tốt nghiệp cá nhân', extras: ['makeup'],
  makeupStaffId: 'u-mai', shootStaffId: 'u-tuan', editStaffId: 'u-tuan', roomId: 'room-b',
};

const CLASH_AT_1000 = {
  error: {
    code: 'CONFLICT',
    message: 'Giờ mới bị trùng lịch.',
    fields: {},
    reasons: [
      'Mai bận 08:00–12:00 (GS-1023) — trùng khung makeup 09:00–10:00.',
      'Tuấn bận 10:00–12:00 (GS-1023) — trùng khung chụp 10:00–12:00.',
    ],
    suggestions: [
      { shootStart: '13:00', makeup: { start: '12:00', end: '13:00', staff: MAI }, shoot: { start: '13:00', end: '15:00', staff: TUAN, room: ROOM_B } },
      { shootStart: '14:00', makeup: { start: '13:00', end: '14:00', staff: MAI }, shoot: { start: '14:00', end: '16:00', staff: TUAN, room: ROOM_B } },
      { shootStart: '15:00', makeup: { start: '14:00', end: '15:00', staff: MAI }, shoot: { start: '15:00', end: '17:00', staff: TUAN, room: ROOM_B } },
    ],
  },
};

const FREE = { clash: false, reasons: [], suggestions: [] };

// --- Trợ giúp trong file ------------------------------------------------------------------------

function as(token) {
  const auth = (req) => req.set('Authorization', `Bearer ${token}`);
  return {
    get: (url) => auth(api().get(url)),
    post: (url, body) => auth(api().post(url)).send(body),
    patch: (url, body) => auth(api().patch(url)).send(body),
  };
}

function expectStatus(res, status) {
  assert.equal(res.status, status, `${res.req?.method} ${res.req?.path}: ${res.status} ${JSON.stringify(res.body)}`);
}

/** GS-1024 qua API như phần Chuẩn bị của 06-bookings.md: đề xuất p-1 14:00 → Linh đồng ý → Thảo tạo booking. */
async function createGs1024(thao, linh) {
  expectStatus(await thao.post('/api/conversations/c-linh/proposals', {
    date: '2026-10-24', shootStart: '14:00', packageId: 'pkg-tn-premium', extras: ['makeup'], staffIds: ['u-mai', 'u-tuan'], roomId: 'room-b',
  }), 201);
  expectStatus(await linh.post('/api/proposals/p-1/answer', { answer: 'accept' }), 200);
  const created = await thao.post('/api/bookings', CREATE_GS_1024);
  expectStatus(created, 201);
  return created.body.booking;
}

async function getBooking(who, code) {
  const res = await who.get(`/api/bookings/${code}`);
  expectStatus(res, 200);
  return res.body.booking;
}

// --- Test ---------------------------------------------------------------------------------------

test('R3 money comes from the package', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));

  expectStatus(await thao.post('/api/conversations/c-linh/proposals', {
    date: '2026-10-24', shootStart: '14:00', packageId: 'pkg-tn-premium', extras: ['makeup'], staffIds: ['u-mai', 'u-tuan'], roomId: 'room-b',
  }), 201);
  expectStatus(await linh.post('/api/proposals/p-1/answer', { answer: 'accept' }), 200);

  // Hợp đồng: body có trường giá → 400 trên đúng trường đó (README mục 3, 06-bookings.md), không tạo booking.
  for (const [field, value] of [['price', 1000], ['deposit', 1], ['remainder', 1], ['paid', 1800000]]) {
    const res = await thao.post('/api/bookings', { ...CREATE_GS_1024, [field]: value });
    expectStatus(res, 400);
    assert.deepEqual(res.body, {
      error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: { [field]: 'Giá do hệ thống tính theo gói.' } },
    });
  }

  // Booking tạo không có trường giá: giá theo gói, cọc 30%, còn lại 70%; mã vẫn GS-1024 (các lần trên không tạo gì).
  const created = await thao.post('/api/bookings', CREATE_GS_1024);
  expectStatus(created, 201);
  assert.equal(created.body.booking.price, 1800000);
  assert.equal(created.body.booking.deposit, 540000);
  assert.equal(created.body.booking.remainder, 1260000);
  assert.equal(created.body.booking.paid, 0);
  assert.deepEqual(created.body, { booking: GS_1024 });
  assert.deepEqual(await getBooking(linh, 'GS-1024'), GS_1024);

  // Đổi giờ cũng không nhận trường giá.
  const patched = await thao.patch('/api/bookings/GS-1024', { date: '2026-10-24', shootStart: '15:00', price: 1000 });
  expectStatus(patched, 400);
  assert.deepEqual(patched.body.error.fields, { price: 'Giá do hệ thống tính theo gói.' });
  assert.deepEqual(await getBooking(thao, 'GS-1024'), GS_1024);
});

test('R7 reschedule is checked at the new time', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  await createGs1024(thao, linh);

  // 10:00: Mai và Tuấn bận vì GS-1023 → 409 kèm lý do và giờ gợi ý; GS-1024 giữ nguyên.
  const clash = await thao.patch('/api/bookings/GS-1024', { date: '2026-10-24', shootStart: '10:00' });
  expectStatus(clash, 409);
  assert.deepEqual(clash.body, CLASH_AT_1000);
  assert.deepEqual(await getBooking(thao, 'GS-1024'), GS_1024);

  // GS-1022 sang 15:00 cùng ngày (trống) → 200, giữ Chờ cọc 30% (PO #5).
  const moved = await thao.patch('/api/bookings/GS-1022', { date: '2026-10-25', shootStart: '15:00' });
  expectStatus(moved, 200);
  assert.deepEqual(moved.body, {
    booking: {
      ...GS_1022,
      makeup: { start: '14:00', end: '15:00', staff: MAI },
      shoot: { start: '15:00', end: '17:00', staff: HA, room: ROOM_A },
    },
  });

  // Ngoài giờ mở cửa (Chủ nhật 25/10 mở 07:30–20:00, chụp 19:00–21:00) → 409, câu giờ mở cửa đứng đầu (C4).
  const late = await thao.patch('/api/bookings/GS-1022', { date: '2026-10-25', shootStart: '19:00' });
  expectStatus(late, 409);
  assert.equal(late.body.error.code, 'CONFLICT');
  assert.ok(late.body.error.reasons[0].includes('Chủ nhật studio mở 07:30–20:00'), JSON.stringify(late.body.error.reasons));
  assert.ok(Array.isArray(late.body.error.suggestions));
  assert.equal((await getBooking(thao, 'GS-1022')).shoot.start, '15:00');

  // GS-1023: việc chụp đã Hoàn thành trong dữ liệu ban đầu → không đổi giờ được (C7).
  const started = await thao.patch('/api/bookings/GS-1023', { date: '2026-10-24', shootStart: '14:00' });
  expectStatus(started, 409);
  assert.deepEqual(started.body, {
    error: { code: 'CONFLICT', message: 'Buổi chụp GS-1023 đã bắt đầu, không đổi giờ được.', fields: {} },
  });
  assert.deepEqual(await getBooking(thao, 'GS-1023'), GS_1023);
});

test('R7 cancel frees people and room', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const check = (body) => thao.post('/api/schedule/check', body);

  // Hủy GS-1022 (Chờ cọc 30%) → Đã hủy; ngày, giờ, khoản tiền giữ lại để xem lịch sử.
  const cancelled = await thao.post('/api/bookings/GS-1022/cancel');
  expectStatus(cancelled, 200);
  assert.deepEqual(cancelled.body, { booking: { ...GS_1022, status: 'Đã hủy' } });

  // Đúng khung cũ của GS-1022 (25/10, makeup Mai 09:00–10:00, chụp Hà 10:00–12:00, Phòng A) → không bị chặn.
  const oldSlot = await check({
    date: '2026-10-25', shootStart: '10:00', packageId: 'pkg-tn-premium', extras: ['makeup'], staffIds: ['u-mai', 'u-ha'], roomId: 'room-a',
  });
  expectStatus(oldSlot, 200);
  assert.deepEqual(oldSlot.body, FREE);

  // Hủy GS-1023 (Đã đặt lịch, đã cọc 3.675.000đ) → paid giữ khoản đã thu; Mai và Phòng A được nhả.
  const mai0900 = {
    date: '2026-10-24', shootStart: '09:00', packageId: 'pkg-tn-premium', extras: ['makeup'], staffIds: ['u-mai', 'u-tuan'], roomId: 'room-a',
  };
  const before = await check(mai0900);
  expectStatus(before, 200);
  assert.equal(before.body.clash, true);

  const cancelledBooked = await thao.post('/api/bookings/GS-1023/cancel');
  expectStatus(cancelledBooked, 200);
  assert.deepEqual(cancelledBooked.body, { booking: { ...GS_1023, status: 'Đã hủy' } });
  assert.equal(cancelledBooked.body.booking.paid, 3675000);

  const afterCancel = await check(mai0900);
  expectStatus(afterCancel, 200);
  assert.ok(!afterCancel.body.reasons.some((r) => r.includes('GS-1023')), JSON.stringify(afterCancel.body.reasons));
  assert.deepEqual(afterCancel.body, FREE);
  const day = await thao.get('/api/schedule?date=2026-10-24');
  expectStatus(day, 200);
  assert.deepEqual(day.body.staff.find((s) => s.id === 'u-mai').busy, []);

  // Hoàn thành hoặc đã hủy → 409.
  const done = await thao.post('/api/bookings/GS-1021/cancel');
  expectStatus(done, 409);
  assert.deepEqual(done.body, { error: { code: 'CONFLICT', message: 'Booking GS-1021 đã Hoàn thành, không hủy được.', fields: {} } });
  assert.deepEqual(await getBooking(thao, 'GS-1021'), GS_1021);

  const twice = await thao.post('/api/bookings/GS-1022/cancel');
  expectStatus(twice, 409);
  assert.equal(twice.body.error.code, 'CONFLICT');
});

test('R3 lists and details', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));

  // Trên seed, Linh chưa có booking.
  const empty = await linh.get('/api/bookings');
  expectStatus(empty, 200);
  assert.deepEqual(empty.body, { bookings: [] });

  await createGs1024(thao, linh);

  const mine = await linh.get('/api/bookings');
  expectStatus(mine, 200);
  assert.deepEqual(mine.body, { bookings: [GS_1024] });

  const all = await thao.get('/api/bookings');
  expectStatus(all, 200);
  assert.deepEqual(all.body, { bookings: [GS_1020, GS_1021, GS_1022, GS_1023, GS_1024] });

  assert.deepEqual(await getBooking(linh, 'GS-1024'), GS_1024);

  const missing = await thao.get('/api/bookings/GS-9999');
  expectStatus(missing, 404);
  assert.deepEqual(missing.body, { error: { code: 'NOT_FOUND', message: 'Không tìm thấy booking GS-9999.', fields: {} } });
});

test('S4 bookings belong to their customer', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  const bao = as(await login('customer2'));
  const tuan = as(await login('tuan'));
  const ha = as(await login('staff3'));
  await createGs1024(thao, linh);

  // Khách khác không xem được (hợp đồng: 403).
  const other = await bao.get('/api/bookings/GS-1024');
  expectStatus(other, 403);
  assert.deepEqual(other.body, { error: { code: 'FORBIDDEN', message: 'Bạn không có quyền xem booking này.', fields: {} } });
  const baoList = await bao.get('/api/bookings');
  expectStatus(baoList, 200);
  assert.deepEqual(baoList.body.bookings.map((b) => b.code), ['GS-1020', 'GS-1023']);

  // Khách chủ booking không đổi giờ, không hủy, không tạo booking.
  const patch = await linh.patch('/api/bookings/GS-1024', { date: '2026-10-24', shootStart: '15:00' });
  expectStatus(patch, 403);
  assert.equal(patch.body.error.code, 'FORBIDDEN');
  const cancel = await linh.post('/api/bookings/GS-1024/cancel');
  expectStatus(cancel, 403);
  assert.deepEqual(cancel.body, {
    error: { code: 'FORBIDDEN', message: 'Chỉ Admin được hủy booking. Bạn hãy nhắn studio trong chat.', fields: {} },
  });
  const create = await linh.post('/api/bookings', CREATE_GS_1024);
  expectStatus(create, 403);
  assert.equal(create.body.error.code, 'FORBIDDEN');
  assert.deepEqual(await getBooking(thao, 'GS-1024'), GS_1024);

  // Nhân viên: Tuấn được giao GS-1023 → xem được; Hà (staff3) không được giao → 403.
  assert.deepEqual(await getBooking(tuan, 'GS-1023'), GS_1023);
  const notAssigned = await ha.get('/api/bookings/GS-1023');
  expectStatus(notAssigned, 403);
  assert.equal(notAssigned.body.error.code, 'FORBIDDEN');
  assert.equal(notAssigned.body.booking, undefined);

  // Không token → 401.
  expectStatus(await api().get('/api/bookings/GS-1024'), 401);
  expectStatus(await api().get('/api/bookings'), 401);
});
