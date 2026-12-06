// S1 (truy vấn không ghép chuỗi), S3 (không CORS mở), S4 (kiểm chủ sở hữu) — rubric PA#4; docs/api/README.md mục 3, 6;
// 01-auth.md, 03…11. Quy ước S3: createApp({ corsOrigin }) — corsOrigin đọc từ CORS_ORIGIN, mặc định không có;
// có thì chỉ đúng origin đó nhận Access-Control-Allow-Origin, không có thì không có header CORS nào.
// Cọc thành công (GS-1024) ký bằng helpers.signVnp như cặp R8.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { pool } from '../src/db/pool.js';
import { api, resetDb, closeDb, login, signVnp, DEMO_ACCOUNTS } from './helpers.js';

after(closeDb);

const ATTACKER = 'http://attacker.example';
const FRONT_END = 'http://localhost:4173';
const INJECTIONS = ["' OR '1'='1", "'; DROP TABLE users; --"];

// PNG 1×1 thật (byte đầu 89 50 4E 47 0D 0A 1A 0A).
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

// --- Trợ giúp trong file ------------------------------------------------------------------------

function as(token) {
  const auth = (req) => (token ? req.set('Authorization', `Bearer ${token}`) : req);
  return {
    get: (url) => auth(api().get(url)),
    post: (url, body) => auth(api().post(url)).send(body),
    put: (url, body) => auth(api().put(url)).send(body),
    patch: (url, body) => auth(api().patch(url)).send(body),
    upload: (code, buffer) => auth(api().post(`/api/bookings/${code}/photos`)).attach('file', buffer, { filepath: 'anh.png', contentType: 'image/png' }),
    send: (method, url, body) => {
      const req = auth(api()[method.toLowerCase()](url));
      return body === undefined ? req : req.send(body);
    },
  };
}

function expectStatus(res, status) {
  assert.equal(res.status, status, `${res.req?.method} ${res.req?.path}: ${res.status} ${JSON.stringify(res.body).slice(0, 300)}`);
}

/** 403 hoặc 404 đúng dạng lỗi chung (README mục 3). */
function expectDenied(res, label) {
  assert.ok([403, 404].includes(res.status), `${label}: ${res.status} ${JSON.stringify(res.body).slice(0, 300)}`);
  assert.ok(['FORBIDDEN', 'NOT_FOUND'].includes(res.body?.error?.code), `${label}: ${JSON.stringify(res.body)}`);
  assert.deepEqual(res.body.error.fields, {}, label);
}

function expectNoCors(res, label) {
  assert.equal(res.headers['access-control-allow-origin'], undefined, `${label}: có Access-Control-Allow-Origin`);
  assert.equal(res.headers['access-control-allow-credentials'], undefined, `${label}: có Access-Control-Allow-Credentials`);
}

async function okBody(res) {
  expectStatus(res, 200);
  return res.body;
}

/** Thời điểm theo giờ Việt Nam (GMT+7), dạng yyyyMMddHHmmss của VNPay. */
function vnpDate(ms) {
  return new Date(ms + 7 * 60 * 60 * 1000).toISOString().replace(/[-:T]/g, '').slice(0, 14);
}

/** GS-1024 qua API (08-reminders.md, Chuẩn bị), Linh cọc thành công → Đã đặt lịch; Tuấn (được giao) tải một ảnh xem trước. */
async function paidGs1024WithPreview(thao, linh, tuan) {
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

  const uploaded = await tuan.upload('GS-1024', PNG);
  expectStatus(uploaded, 201);
  return { photoId: uploaded.body.photo.id };
}

// --- S3 -----------------------------------------------------------------------------------------

test('S3 no CORS by default', async () => {
  await resetDb();

  // App mặc định (không CORS_ORIGIN): không có header CORS nào, kể cả với origin lạ.
  const list = await api().get('/api/catalogue').set('Origin', ATTACKER);
  expectStatus(list, 200);
  assert.ok(Array.isArray(list.body.services) && list.body.services.length > 0);
  expectNoCors(list, 'GET /api/catalogue');

  const preflight = await api().options('/api/auth/login')
    .set('Origin', ATTACKER)
    .set('Access-Control-Request-Method', 'POST')
    .set('Access-Control-Request-Headers', 'content-type, authorization');
  assert.ok(preflight.status < 500, `OPTIONS /api/auth/login: ${preflight.status}`);
  expectNoCors(preflight, 'OPTIONS /api/auth/login');

  // Đăng nhập từ origin lạ vẫn trả lời bình thường nhưng không cho trình duyệt đọc (không có header CORS).
  const signIn = await api().post('/api/auth/login').set('Origin', ATTACKER).send(DEMO_ACCOUNTS.linh);
  expectStatus(signIn, 200);
  expectNoCors(signIn, 'POST /api/auth/login');
});

test('S3 only the configured origin', async () => {
  await resetDb();
  const app = createApp({ corsOrigin: FRONT_END });

  // Đúng origin đã cấu hình: nhận đúng giá trị đó, không phải "*".
  const allowed = await request(app).get('/api/catalogue').set('Origin', FRONT_END);
  expectStatus(allowed, 200);
  assert.equal(allowed.headers['access-control-allow-origin'], FRONT_END);

  const allowedPreflight = await request(app).options('/api/auth/login')
    .set('Origin', FRONT_END)
    .set('Access-Control-Request-Method', 'POST')
    .set('Access-Control-Request-Headers', 'content-type, authorization');
  assert.ok([200, 204].includes(allowedPreflight.status), `OPTIONS /api/auth/login: ${allowedPreflight.status}`);
  assert.equal(allowedPreflight.headers['access-control-allow-origin'], FRONT_END);

  // Origin khác: không có header, không phản chiếu origin, không "*".
  const other = await request(app).get('/api/catalogue').set('Origin', ATTACKER);
  expectStatus(other, 200);
  expectNoCors(other, 'GET /api/catalogue (attacker)');
  const otherPreflight = await request(app).options('/api/auth/login')
    .set('Origin', ATTACKER)
    .set('Access-Control-Request-Method', 'POST');
  assert.ok(otherPreflight.status < 500, `OPTIONS /api/auth/login (attacker): ${otherPreflight.status}`);
  expectNoCors(otherPreflight, 'OPTIONS /api/auth/login (attacker)');
});

// --- S1 -----------------------------------------------------------------------------------------

test('S1 sweep', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  const bao = as(await login('customer2'));
  const tuan = as(await login('tuan'));
  const superadmin = as(await login('superadmin'));

  // 1) Ô đăng nhập (01-auth.md): chuỗi tiêm ở email hoặc mật khẩu → 400/401, không bao giờ 200 hay 500.
  for (const value of INJECTIONS) {
    for (const body of [
      { email: value, password: value },
      { email: DEMO_ACCOUNTS.linh.email, password: value },
      { email: `${DEMO_ACCOUNTS.linh.email}${value}`, password: DEMO_ACCOUNTS.linh.password },
    ]) {
      const res = await api().post('/api/auth/login').send(body);
      assert.ok([400, 401].includes(res.status), `login ${JSON.stringify(body)}: ${res.status} ${JSON.stringify(res.body)}`);
      assert.equal(res.body.token, undefined);
    }
  }

  // 2) Tham số query của hợp đồng: chỉ có GET /api/schedule?date (04-schedule.md). Tiêm → 400 fields.date.
  //    Hợp đồng không có tham số tìm kiếm, lọc hay sắp xếp (không có sort nên không có danh sách cột sort để thử ngoài danh sách).
  const day = await okBody(await thao.get('/api/schedule?date=2026-10-24'));
  for (const value of INJECTIONS) {
    const res = await thao.get(`/api/schedule?date=${encodeURIComponent(value)}`);
    expectStatus(res, 400);
    assert.equal(res.body.error.code, 'VALIDATION');
    assert.deepEqual(Object.keys(res.body.error.fields), ['date']);
    const tail = await thao.get(`/api/schedule?date=${encodeURIComponent(`2026-10-24${value}`)}`);
    expectStatus(tail, 400);
  }

  // 3) Danh sách nhận tham số lạ kiểu tìm kiếm/lọc/sắp xếp: bị bỏ qua — kết quả đúng bằng khi không gửi, không thừa.
  const lists = [
    [linh, '/api/conversations'], [thao, '/api/conversations'], [linh, '/api/bookings'], [bao, '/api/bookings'],
    [thao, '/api/bookings'], [tuan, '/api/jobs'], [bao, '/api/reminders'], [superadmin, '/api/admins'], [api, '/api/catalogue'],
  ];
  for (const [who, url] of lists) {
    const get = (u) => (who === api ? api().get(u) : who.get(u));
    const baseline = await okBody(await get(url));
    for (const value of INJECTIONS) {
      const v = encodeURIComponent(value);
      const res = await get(`${url}?q=${v}&search=${v}&status=${v}&customerId=${v}&sort=${v}&order=${v}&limit=${v}`);
      assert.ok(res.status === 200 || res.status === 400, `${url}: ${res.status} ${JSON.stringify(res.body)}`);
      if (res.status === 200) assert.deepEqual(res.body, baseline, `${url} trả khác khi có tham số lạ`);
    }
  }
  assert.deepEqual(await okBody(await thao.get('/api/schedule?date=2026-10-24&sort=label%27%3B--')), day);

  // 4) Tham số path (id, mã) mang chuỗi tiêm → 400/403/404, không bao giờ 200 hay 500.
  for (const value of INJECTIONS) {
    const v = encodeURIComponent(value);
    for (const [who, method, url, body] of [
      [linh, 'GET', `/api/conversations/${v}`],
      [linh, 'GET', `/api/conversations/c-linh${v}`],
      [linh, 'POST', `/api/conversations/${v}/messages`, { text: 'Chào studio' }],
      [linh, 'GET', `/api/bookings/${v}`],
      [bao, 'GET', `/api/bookings/GS-1023${v}`],
      [linh, 'GET', `/api/payments/${v}`],
      [bao, 'GET', `/api/bookings/${v}/photos`],
      [bao, 'GET', `/api/bookings/GS-1023/photos/${v}/file`],
      [tuan, 'PATCH', `/api/jobs/${v}`, { status: 'Đang làm' }],
      [linh, 'POST', `/api/proposals/${v}/answer`, { answer: 'accept' }],
    ]) {
      const res = await who.send(method, url, body);
      assert.ok([400, 403, 404].includes(res.status), `${method} ${url}: ${res.status} ${JSON.stringify(res.body)}`);
    }
  }

  // Bảng users còn nguyên: Linh vẫn đăng nhập được; danh sách vẫn như trước.
  const linhAgain = await api().post('/api/auth/login').send(DEMO_ACCOUNTS.linh);
  expectStatus(linhAgain, 200);
  assert.equal(linhAgain.body.user.id, 'u-linh');
  assert.deepEqual((await okBody(await bao.get('/api/bookings'))).bookings.map((b) => b.code).sort(), ['GS-1020', 'GS-1023']);
});

// --- S4 -----------------------------------------------------------------------------------------

test('S4 sweep', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  const bao = as(await login('customer2'));
  const tuan = as(await login('tuan'));
  const ha = as(await login('staff3'));
  const superadmin = as(await login('superadmin'));
  const anonymous = as(null);
  const { photoId } = await paidGs1024WithPreview(thao, linh, tuan);
  const photoUrl = `/api/bookings/GS-1024/photos/${photoId}/file`;

  // 1) Mọi endpoint bảo vệ của bảng README mục 6 (trừ health, login, catalogue, vnpay-return): không token → 401;
  //    token sai → 401. :id thay bằng id có thật.
  const PROTECTED = [
    ['GET', '/api/auth/me'],
    ['GET', '/api/conversations'],
    ['GET', '/api/conversations/c-linh'],
    ['POST', '/api/conversations/c-linh/messages', { text: 'Chào studio' }],
    ['POST', '/api/messages', { text: 'Chào studio' }],
    ['POST', '/api/booking-requests', { shootType: 'Tốt nghiệp cá nhân', packageId: 'pkg-tn-premium', date: '2026-10-24', shootStart: '14:00' }],
    ['GET', '/api/schedule?date=2026-10-24'],
    ['POST', '/api/schedule/check', { date: '2026-10-24', shootStart: '14:00', packageId: 'pkg-tn-premium', extras: ['makeup'], staffIds: ['u-mai', 'u-tuan'], roomId: 'room-b' }],
    ['POST', '/api/conversations/c-linh/proposals', { date: '2026-10-24', shootStart: '16:00', packageId: 'pkg-tn-premium', extras: [], staffIds: ['u-tuan'], roomId: 'room-b' }],
    ['POST', '/api/proposals/p-1/answer', { answer: 'accept' }],
    ['POST', '/api/bookings', { conversationId: 'c-linh', proposalId: 'p-1' }],
    ['GET', '/api/bookings'],
    ['GET', '/api/bookings/GS-1024'],
    ['PATCH', '/api/bookings/GS-1024', { date: '2026-10-24', shootStart: '16:00' }],
    ['POST', '/api/bookings/GS-1024/cancel'],
    ['POST', '/api/bookings/GS-1024/payments', { kind: 'remainder' }],
    ['GET', '/api/payments/PAY-1'],
    ['GET', '/api/reminders'],
    ['GET', '/api/jobs'],
    ['PATCH', '/api/jobs/j-1024-shoot', { status: 'Đang làm' }],
    ['POST', '/api/bookings/GS-1024/photos'],
    ['GET', '/api/bookings/GS-1024/photos'],
    ['GET', photoUrl],
    ['PUT', '/api/bookings/GS-1024/selection', { photoIds: [photoId] }],
    ['PUT', '/api/bookings/GS-1024/final-link', { url: 'https://evil.example/GS-1024' }],
    ['POST', '/api/bookings/GS-1024/receive'],
    ['GET', '/api/admins'],
    ['POST', '/api/admins', { name: 'Kẻ lạ', email: 'la@gradstudio.test', password: 'la-demo-2026' }],
    ['GET', '/api/settings'],
    ['PUT', '/api/settings', { openingHours: { weekday: { open: '00:00', close: '23:59' }, weekend: { open: '00:00', close: '23:59' } }, reminderHoursBefore: 1 }],
  ];
  assert.equal(PROTECTED.length, 30, 'README mục 6: 34 endpoint, 4 không cần token');

  // Trạng thái trước các lần thử (để chứng minh "không đổi gì").
  const snapshot = async () => ({
    booking: await okBody(await thao.get('/api/bookings/GS-1024')),
    bookings: await okBody(await thao.get('/api/bookings')),
    conversation: await okBody(await thao.get('/api/conversations/c-linh')),
    conversations: await okBody(await thao.get('/api/conversations')),
    jobs: await okBody(await tuan.get('/api/jobs')),
    photos: await okBody(await thao.get('/api/bookings/GS-1024/photos')),
    reminders: await okBody(await linh.get('/api/reminders')),
    admins: await okBody(await superadmin.get('/api/admins')),
    settings: await okBody(await superadmin.get('/api/settings')),
    payments: (await pool.query('SELECT id, status FROM payments ORDER BY id')).rows,
    users: (await pool.query('SELECT id, role FROM users ORDER BY id')).rows,
  });
  const before = await snapshot();

  const badToken = as('khong-phai-token');
  for (const [method, url, body] of PROTECTED) {
    for (const [who, label] of [[anonymous, 'không token'], [badToken, 'token sai']]) {
      const res = await who.send(method, url, body);
      expectStatus(res, 401);
      assert.equal(res.body.error.code, 'UNAUTHENTICATED', `${method} ${url} (${label})`);
      assert.deepEqual(res.body.error.fields, {});
    }
  }

  // 2) Các request S4 của rubric → 403/404.
  // customer2 (Bảo): đọc GS-1024, trả cọc, chọn ảnh, đọc hội thoại của Linh (và nhắn vào đó, đọc lần thanh toán, xem bộ ảnh).
  expectDenied(await bao.get('/api/bookings/GS-1024'), 'customer2 GET GS-1024');
  expectDenied(await bao.post('/api/bookings/GS-1024/payments', { kind: 'deposit' }), 'customer2 trả cọc GS-1024');
  expectDenied(await bao.post('/api/bookings/GS-1024/payments', { kind: 'remainder' }), 'customer2 trả 70% GS-1024');
  expectDenied(await bao.put('/api/bookings/GS-1024/selection', { photoIds: [photoId] }), 'customer2 chọn ảnh GS-1024');
  expectDenied(await bao.get('/api/conversations/c-linh'), 'customer2 đọc c-linh');
  expectDenied(await bao.post('/api/conversations/c-linh/messages', { text: 'Xin chào' }), 'customer2 nhắn vào c-linh');
  expectDenied(await bao.get('/api/payments/PAY-1'), 'customer2 đọc PAY-1');
  expectDenied(await bao.get('/api/bookings/GS-1024/photos'), 'customer2 xem bộ ảnh GS-1024');
  expectDenied(await bao.post('/api/bookings/GS-1024/receive'), 'customer2 nhận ảnh GS-1024');

  // staff3 (Hà, không được giao GS-1024): cập nhật việc của GS-1024, tải ảnh xem trước lên GS-1024.
  for (const job of ['j-1024-makeup', 'j-1024-shoot', 'j-1024-edit']) {
    expectDenied(await ha.patch(`/api/jobs/${job}`, { status: 'Đang làm' }), `staff3 PATCH ${job}`);
  }
  expectDenied(await ha.upload('GS-1024', PNG), 'staff3 tải ảnh lên GS-1024');
  expectDenied(await ha.get('/api/bookings/GS-1024'), 'staff3 GET GS-1024');

  // linh (khách, chủ GS-1024): tạo, đổi, hủy booking, thêm link file.
  expectDenied(await linh.post('/api/bookings', {
    conversationId: 'c-linh', proposalId: 'p-1', packageId: 'pkg-tn-premium', shootType: 'Tốt nghiệp cá nhân',
    extras: ['makeup'], makeupStaffId: 'u-mai', shootStaffId: 'u-tuan', editStaffId: 'u-tuan', roomId: 'room-b',
  }), 'linh tạo booking');
  expectDenied(await linh.patch('/api/bookings/GS-1024', { date: '2026-10-24', shootStart: '16:00' }), 'linh đổi giờ GS-1024');
  expectDenied(await linh.post('/api/bookings/GS-1024/cancel'), 'linh hủy GS-1024');
  expectDenied(await linh.put('/api/bookings/GS-1024/final-link', { url: 'https://evil.example/GS-1024' }), 'linh thêm link');

  // thao (Admin): tạo tài khoản Admin, đổi cài đặt.
  expectDenied(await thao.post('/api/admins', { name: 'Kẻ lạ', email: 'la@gradstudio.test', password: 'la-demo-2026' }), 'thao tạo Admin');
  expectDenied(await thao.put('/api/settings', {
    openingHours: { weekday: { open: '00:00', close: '23:59' }, weekend: { open: '00:00', close: '23:59' } }, reminderHoursBefore: 1,
  }), 'thao đổi cài đặt');

  // Không token hoặc customer2: mở ảnh xem trước của GS-1024 (chủ và người được giao thì mở được).
  expectStatus(await anonymous.get(photoUrl), 401);
  expectDenied(await bao.get(photoUrl), 'customer2 mở ảnh GS-1024');
  expectDenied(await ha.get(photoUrl), 'staff3 mở ảnh GS-1024');
  const owner = await linh.get(photoUrl);
  expectStatus(owner, 200);
  assert.equal(owner.headers['content-type'].split(';')[0], 'image/png');

  // 3) Danh sách chỉ có thứ người gọi được thấy.
  const baoBookings = (await okBody(await bao.get('/api/bookings'))).bookings.map((b) => b.code);
  assert.ok(!baoBookings.includes('GS-1024'), JSON.stringify(baoBookings));
  const baoConversations = (await okBody(await bao.get('/api/conversations'))).conversations.map((c) => c.id);
  assert.ok(!baoConversations.includes('c-linh'), JSON.stringify(baoConversations));
  const haJobs = (await okBody(await ha.get('/api/jobs'))).jobs.map((j) => j.id);
  assert.ok(haJobs.every((id) => !id.startsWith('j-1024-')), JSON.stringify(haJobs));
  const linhBookings = (await okBody(await linh.get('/api/bookings'))).bookings.map((b) => b.code);
  assert.deepEqual(linhBookings, ['GS-1024']);

  // 4) Không đổi gì.
  assert.deepEqual(await snapshot(), before);
});
