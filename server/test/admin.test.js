// ADMIN (tài khoản Admin, cài đặt hệ thống) và S4 (chỉ Superadmin) — docs/api/11-admin.md, 01-auth.md, 08-reminders.md;
// README mục 3, 4, 5; PO PA#3 số 1; PO PA#4 C4, C13.
// Cọc thành công (test nhắc lịch) ký bằng helpers.signVnp như cặp R8.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { pool } from '../src/db/pool.js';
import { api, resetDb, closeDb, login, signVnp } from './helpers.js';

after(closeDb);

const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

// --- Giá trị của hợp đồng (11-admin.md) ---------------------------------------------------------

const THAO = { id: 'u-thao', name: 'Thảo', email: 'thao@gradstudio.test', createdAt: '2026-09-01T09:00:00+07:00' };
const QUAN = { name: 'Nguyễn Minh Quân', email: 'quan@gradstudio.test', password: 'quan-demo-2026' };
const INITIAL_SETTINGS = {
  openingHours: { weekday: { open: '08:00', close: '20:00' }, weekend: { open: '07:30', close: '20:00' } },
  reminderHoursBefore: 24,
};
const WEEKEND_TILL_21 = {
  openingHours: { weekday: { open: '08:00', close: '20:00' }, weekend: { open: '07:30', close: '21:00' } },
  reminderHoursBefore: 24,
};
const INVALID_SETTINGS = {
  openingHours: { weekday: { open: '20:00', close: '08:00' }, weekend: { open: '07:30', close: '20:00' } },
  reminderHoursBefore: 0,
};
const CLOSE_BEFORE_OPEN = 'Giờ đóng cửa phải sau giờ mở cửa.';
const HOURS_RANGE = 'Nhập số giờ từ 1 đến 168.';

// --- Trợ giúp trong file ------------------------------------------------------------------------

function as(token) {
  const auth = (req) => (token ? req.set('Authorization', `Bearer ${token}`) : req);
  return {
    get: (url) => auth(api().get(url)),
    post: (url, body) => auth(api().post(url)).send(body),
    put: (url, body) => auth(api().put(url)).send(body),
    patch: (url, body) => auth(api().patch(url)).send(body),
  };
}

function expectStatus(res, status) {
  assert.equal(res.status, status, `${res.req?.method} ${res.req?.path}: ${res.status} ${JSON.stringify(res.body)}`);
}

async function settingsNow(superadmin) {
  const res = await superadmin.get('/api/settings');
  expectStatus(res, 200);
  return res.body;
}

async function adminsNow(superadmin) {
  const res = await superadmin.get('/api/admins');
  expectStatus(res, 200);
  return res.body.admins;
}

/** Thời điểm theo giờ Việt Nam (GMT+7), dạng yyyyMMddHHmmss của VNPay. */
function vnpDate(ms) {
  return new Date(ms + 7 * 60 * 60 * 1000).toISOString().replace(/[-:T]/g, '').slice(0, 14);
}

/** GS-1024 qua API (08-reminders.md, Chuẩn bị) rồi Linh cọc thành công (kết quả VNPay ký đúng) → Đã đặt lịch. */
async function bookAndPayGs1024(thao, linh) {
  const proposed = await thao.post('/api/conversations/c-linh/proposals', {
    date: '2026-10-24', shootStart: '14:00', packageId: 'pkg-tn-premium', extras: ['makeup'], staffIds: ['u-mai', 'u-tuan'], roomId: 'room-b',
  });
  expectStatus(proposed, 201);
  expectStatus(await linh.post(`/api/proposals/${proposed.body.proposal.id}/answer`, { answer: 'accept' }), 200);
  const created = await thao.post('/api/bookings', {
    conversationId: 'c-linh', proposalId: proposed.body.proposal.id, packageId: 'pkg-tn-premium', shootType: 'Tốt nghiệp cá nhân',
    extras: ['makeup'], makeupStaffId: 'u-mai', shootStaffId: 'u-tuan', editStaffId: 'u-tuan', roomId: 'room-b',
  });
  expectStatus(created, 201);
  assert.equal(created.body.booking.code, 'GS-1024');

  const started = await linh.post('/api/bookings/GS-1024/payments', { kind: 'deposit' });
  expectStatus(started, 201);
  const p = Object.fromEntries(new URL(started.body.redirectUrl).searchParams);
  const params = {
    ...signVnp({
      vnp_Amount: p.vnp_Amount, vnp_BankCode: 'NCB', vnp_BankTranNo: 'VNP14000001', vnp_CardType: 'ATM',
      vnp_OrderInfo: p.vnp_OrderInfo, vnp_PayDate: vnpDate(Date.now()), vnp_ResponseCode: '00', vnp_TmnCode: p.vnp_TmnCode,
      vnp_TransactionNo: '14000001', vnp_TransactionStatus: '00', vnp_TxnRef: p.vnp_TxnRef,
    }),
    vnp_SecureHashType: 'HmacSHA512',
  };
  const paid = await api().post('/api/payments/vnpay-return').send({ params });
  expectStatus(paid, 200);
  assert.equal(paid.body.booking.status, 'Đã đặt lịch');
}

async function remindersOf(customer) {
  const res = await customer.get('/api/reminders');
  expectStatus(res, 200);
  return res.body.reminders;
}

// --- Test ---------------------------------------------------------------------------------------

test('ADMIN accounts', async () => {
  await resetDb();
  const superadmin = as(await login('superadmin'));

  // Danh sách ban đầu (ví dụ của 11-admin.md).
  assert.deepEqual(await adminsNow(superadmin), [THAO]);

  // Tạo Admin Nguyễn Minh Quân → 201, id u-<phần trước @>, không có mật khẩu trong câu trả lời.
  const created = await superadmin.post('/api/admins', QUAN);
  expectStatus(created, 201);
  const { createdAt, ...rest } = created.body.admin;
  assert.deepEqual(rest, { id: 'u-quan', name: QUAN.name, email: QUAN.email });
  assert.match(createdAt, ISO_WITH_ZONE);
  assert.ok(!JSON.stringify(created.body).includes(QUAN.password), 'câu trả lời không được chứa mật khẩu');

  // Đăng nhập được ngay, vai trò admin.
  const signedIn = await api().post('/api/auth/login').send({ email: QUAN.email, password: QUAN.password });
  expectStatus(signedIn, 200);
  assert.equal(signedIn.body.user.id, 'u-quan');
  assert.equal(signedIn.body.user.role, 'admin');
  const me = await as(signedIn.body.token).get('/api/auth/me');
  expectStatus(me, 200);
  assert.equal(me.body.user.role, 'admin');

  // Danh sách: cũ nhất trước.
  assert.deepEqual(await adminsNow(superadmin), [THAO, created.body.admin]);

  // Gửi kèm "role": "superadmin" → vai trò không lấy từ body: tài khoản mới vẫn là admin.
  const minh = { name: 'Lê Văn Minh', email: 'minh@gradstudio.test', password: 'minh-demo-2026' };
  const withRole = await superadmin.post('/api/admins', { ...minh, role: 'superadmin' });
  expectStatus(withRole, 201);
  assert.equal(withRole.body.admin.id, 'u-minh');
  assert.equal(withRole.body.admin.role, undefined);
  const minhLogin = await api().post('/api/auth/login').send({ email: minh.email, password: minh.password });
  expectStatus(minhLogin, 200);
  assert.equal(minhLogin.body.user.role, 'admin');
  // Admin không phải Superadmin: không quản lý tài khoản Admin.
  const minhAdmins = await as(minhLogin.body.token).get('/api/admins');
  expectStatus(minhAdmins, 403);
  assert.equal(minhAdmins.body.error.code, 'FORBIDDEN');

  // Email trùng → 409 (ví dụ của 11-admin.md); không phân biệt hoa thường, mọi vai trò.
  const duplicate = await superadmin.post('/api/admins', QUAN);
  expectStatus(duplicate, 409);
  assert.deepEqual(duplicate.body, { error: { code: 'CONFLICT', message: 'Email quan@gradstudio.test đã có tài khoản.', fields: {} } });
  const customerEmail = await superadmin.post('/api/admins', { name: 'Linh khác', email: 'Linh@GradStudio.test', password: 'linh-khac-2026' });
  expectStatus(customerEmail, 409);
  assert.equal(customerEmail.body.error.code, 'CONFLICT');
  assert.deepEqual(customerEmail.body.error.fields, {});

  // Thiếu tên, mật khẩu quá ngắn → 400 đủ hai trường (ví dụ của 11-admin.md).
  const invalid = await superadmin.post('/api/admins', { email: 'minh2@gradstudio.test', password: '123' });
  expectStatus(invalid, 400);
  assert.deepEqual(invalid.body, {
    error: {
      code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.',
      fields: { name: 'Vui lòng nhập tên (1–100 ký tự).', password: 'Mật khẩu tối thiểu 8 ký tự.' },
    },
  });

  // Các lần bị từ chối không tạo gì.
  assert.deepEqual((await adminsNow(superadmin)).map((a) => a.id), ['u-thao', 'u-quan', 'u-minh']);

  // Mật khẩu mới không lưu dạng chữ (chỉ đọc CSDL).
  const { rows } = await pool.query('SELECT * FROM users WHERE id = ANY($1)', [['u-quan', 'u-minh']]);
  assert.equal(rows.length, 2);
  for (const row of rows) {
    assert.equal(row.role, 'admin');
    assert.match(row.password_hash, /^\$2[aby]\$\d{2}\$/, `password_hash của ${row.id} phải là bcrypt`);
    for (const [column, value] of Object.entries(row)) {
      if (value === null) continue;
      for (const password of [QUAN.password, minh.password]) {
        assert.ok(!String(value).includes(password), `users.${column} của ${row.id} chứa mật khẩu dạng chữ`);
      }
    }
  }
});

test('ADMIN settings', async () => {
  await resetDb();
  const superadmin = as(await login('superadmin'));

  // Cài đặt ban đầu (ví dụ của 11-admin.md).
  assert.deepEqual(await settingsNow(superadmin), INITIAL_SETTINGS);

  // Cuối tuần mở tới 21:00 → 200, trả cài đặt sau khi lưu; đọc lại thấy giá trị mới.
  const saved = await superadmin.put('/api/settings', WEEKEND_TILL_21);
  expectStatus(saved, 200);
  assert.deepEqual(saved.body, WEEKEND_TILL_21);
  assert.deepEqual(await settingsNow(superadmin), WEEKEND_TILL_21);

  // Ngày thường đóng trước mở và số giờ nhắc 0 → 400 đủ hai trường (ví dụ của 11-admin.md).
  const invalid = await superadmin.put('/api/settings', INVALID_SETTINGS);
  expectStatus(invalid, 400);
  assert.deepEqual(invalid.body, {
    error: {
      code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.',
      fields: { 'openingHours.weekday': CLOSE_BEFORE_OPEN, reminderHoursBefore: HOURS_RANGE },
    },
  });

  // Từng lỗi riêng: chỉ trường đó.
  const weekdayOnly = await superadmin.put('/api/settings', { ...WEEKEND_TILL_21, openingHours: { ...WEEKEND_TILL_21.openingHours, weekday: { open: '20:00', close: '08:00' } } });
  expectStatus(weekdayOnly, 400);
  assert.deepEqual(weekdayOnly.body.error.fields, { 'openingHours.weekday': CLOSE_BEFORE_OPEN });
  const zeroHours = await superadmin.put('/api/settings', { ...WEEKEND_TILL_21, reminderHoursBefore: 0 });
  expectStatus(zeroHours, 400);
  assert.deepEqual(zeroHours.body.error.fields, { reminderHoursBefore: HOURS_RANGE });

  // Các lần bị từ chối không đổi gì.
  assert.deepEqual(await settingsNow(superadmin), WEEKEND_TILL_21);
});

test('ADMIN reminder setting applies to new reminders only', async () => {
  await resetDb();
  const superadmin = as(await login('superadmin'));
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  await bookAndPayGs1024(thao, linh);

  // Nhắc tạo lúc cọc: makeup 13:00 ngày 24/10 − 24 giờ (08-reminders.md).
  const before = await remindersOf(linh);
  assert.deepEqual(before, [{
    id: 'r-GS-1024', bookingCode: 'GS-1024', milestone: 'Makeup 13:00 · 24/10/2026',
    sendAt: '2026-10-23T13:00:00+07:00', channels: ['email', 'account'], emailStatus: 'Đã lên lịch',
  }]);

  // Superadmin đổi số giờ nhắc lên 48.
  const fortyEight = { ...INITIAL_SETTINGS, reminderHoursBefore: 48 };
  const saved = await superadmin.put('/api/settings', fortyEight);
  expectStatus(saved, 200);
  assert.deepEqual(saved.body, fortyEight);

  // Nhắc đã có, kể cả Đã lên lịch, giữ nguyên sendAt (C13).
  assert.deepEqual(await remindersOf(linh), before);

  // Nhắc được tính lại vì Admin đổi giờ sau đó thì dùng 48 giờ: chụp 16:00, makeup 15:00 ngày 24/10 − 48 giờ.
  const moved = await thao.patch('/api/bookings/GS-1024', { date: '2026-10-24', shootStart: '16:00' });
  expectStatus(moved, 200);
  assert.deepEqual(await remindersOf(linh), [{
    ...before[0], milestone: 'Makeup 15:00 · 24/10/2026', sendAt: '2026-10-22T15:00:00+07:00',
  }]);
});

test('S4 superadmin endpoints', async () => {
  await resetDb();
  const superadmin = as(await login('superadmin'));
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  const anonymous = as(null);
  assert.deepEqual(await settingsNow(superadmin), INITIAL_SETTINGS);
  assert.deepEqual(await adminsNow(superadmin), [THAO]);

  // Admin Thảo: không xem, không tạo Admin, không đọc hay đổi cài đặt → 403.
  const thaoList = await thao.get('/api/admins');
  expectStatus(thaoList, 403);
  assert.deepEqual(thaoList.body, { error: { code: 'FORBIDDEN', message: 'Chỉ Superadmin quản lý tài khoản Admin.', fields: {} } });
  for (const res of [
    await thao.post('/api/admins', QUAN),
    await thao.get('/api/settings'),
    await thao.put('/api/settings', WEEKEND_TILL_21),
  ]) {
    expectStatus(res, 403);
    assert.equal(res.body.error.code, 'FORBIDDEN');
    assert.deepEqual(res.body.error.fields, {});
  }

  // Khách Linh → 403.
  for (const res of [
    await linh.get('/api/admins'),
    await linh.post('/api/admins', QUAN),
    await linh.get('/api/settings'),
    await linh.put('/api/settings', WEEKEND_TILL_21),
  ]) {
    expectStatus(res, 403);
    assert.equal(res.body.error.code, 'FORBIDDEN');
  }

  // Không token → 401.
  for (const res of [
    await anonymous.get('/api/admins'),
    await anonymous.post('/api/admins', QUAN),
    await anonymous.get('/api/settings'),
    await anonymous.put('/api/settings', WEEKEND_TILL_21),
  ]) {
    expectStatus(res, 401);
    assert.equal(res.body.error.code, 'UNAUTHENTICATED');
  }

  // Không đổi gì: không có Admin mới, cài đặt như ban đầu, quan không đăng nhập được.
  assert.deepEqual(await adminsNow(superadmin), [THAO]);
  assert.deepEqual(await settingsNow(superadmin), INITIAL_SETTINGS);
  const quanLogin = await api().post('/api/auth/login').send({ email: QUAN.email, password: QUAN.password });
  expectStatus(quanLogin, 401);
});
