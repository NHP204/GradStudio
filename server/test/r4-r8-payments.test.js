// R4 (cọc giữ chỗ, và chỉ khi đó), R8 (cổng thanh toán thật, chỉ tin chữ ký), S4 (chỉ chủ booking trả tiền) —
// docs/api/07-payments.md, 06-bookings.md, 08-reminders.md; PO PA#3 số 7, 8; PO PA#4 C1, C2, C3, C11.
// OFFLINE: không gọi VNPay. Kết quả "từ VNPay" do test dựng và ký bằng helpers.signVnp (VNP_HASH_SECRET của môi trường),
// lấy vnp_TxnRef, vnp_Amount, vnp_TmnCode, vnp_OrderInfo từ redirectUrl máy chủ trả.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import config from '../src/config.js';
import { pool } from '../src/db/pool.js';
import { api, resetDb, closeDb, login, signVnp } from './helpers.js';

after(closeDb);

const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
const FIFTEEN_MINUTES = 15 * 60 * 1000;

// --- Giá trị của hợp đồng ----------------------------------------------------------------------

const PREMIUM_SLOT = {
  date: '2026-10-24', shootStart: '14:00', packageId: 'pkg-tn-premium', extras: ['makeup'], staffIds: ['u-mai', 'u-tuan'], roomId: 'room-b',
};
const UNPAID = 'Chưa thanh toán';
const PAID = 'Đã thanh toán';
const FAILED_DEPOSIT = 'Thanh toán không thành công, booking vẫn chờ cọc.';
const EXPIRED = { error: { code: 'CONFLICT', message: 'Lần thanh toán đã hết hạn, hãy tạo lần thanh toán mới.', fields: {} } };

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

/** Thời điểm theo giờ Việt Nam (GMT+7), dạng yyyyMMddHHmmss của VNPay. */
function vnpDate(ms) {
  return new Date(ms + 7 * 60 * 60 * 1000).toISOString().replace(/[-:T]/g, '').slice(0, 14);
}

/** HH:MM giờ Việt Nam của một thời điểm ISO. */
function vnClock(iso) {
  return new Date(Date.parse(iso) + 7 * 60 * 60 * 1000).toISOString().slice(11, 16);
}

/** Đề xuất 14:00 (Mai, Tuấn, Phòng B) trong hội thoại, khách đồng ý, Thảo tạo booking; trả mã booking. */
async function bookFromConversation(thao, customer, conversationId, editStaffId) {
  const proposed = await thao.post(`/api/conversations/${conversationId}/proposals`, PREMIUM_SLOT);
  expectStatus(proposed, 201);
  expectStatus(await customer.post(`/api/proposals/${proposed.body.proposal.id}/answer`, { answer: 'accept' }), 200);
  const created = await thao.post('/api/bookings', {
    conversationId, proposalId: proposed.body.proposal.id, packageId: 'pkg-tn-premium', shootType: 'Tốt nghiệp cá nhân',
    extras: ['makeup'], makeupStaffId: 'u-mai', shootStaffId: 'u-tuan', editStaffId, roomId: 'room-b',
  });
  expectStatus(created, 201);
  return created.body.booking.code;
}

/** GS-1024 qua API (06-bookings.md, Chuẩn bị). */
async function createGs1024(thao, linh, editStaffId = 'u-tuan') {
  const code = await bookFromConversation(thao, linh, 'c-linh', editStaffId);
  assert.equal(code, 'GS-1024');
  return code;
}

/** Khách tạo lần thanh toán cọc → {payment, redirectUrl, params (tham số trên redirectUrl)}. */
async function startDeposit(customer, code) {
  const res = await customer.post(`/api/bookings/${code}/payments`, { kind: 'deposit' });
  expectStatus(res, 201);
  const url = new URL(res.body.redirectUrl);
  return { ...res.body, params: Object.fromEntries(url.searchParams) };
}

/**
 * Kết quả VNPay mang về VNP_RETURN_URL cho một lần thanh toán, ký đúng bằng signVnp.
 * @param {Record<string, string>} redirectParams tham số trên redirectUrl
 * @param {Record<string, string>} [overrides] đổi trước khi ký (vnp_ResponseCode, vnp_Amount, vnp_PayDate…)
 */
function vnpayResult(redirectParams, overrides = {}) {
  const signed = signVnp({
    vnp_Amount: redirectParams.vnp_Amount,
    vnp_BankCode: 'NCB',
    vnp_BankTranNo: 'VNP14000001',
    vnp_CardType: 'ATM',
    vnp_OrderInfo: redirectParams.vnp_OrderInfo,
    vnp_PayDate: vnpDate(Date.now()),
    vnp_ResponseCode: '00',
    vnp_TmnCode: redirectParams.vnp_TmnCode,
    vnp_TransactionNo: '14000001',
    vnp_TransactionStatus: '00',
    vnp_TxnRef: redirectParams.vnp_TxnRef,
    ...overrides,
  });
  return { ...signed, vnp_SecureHashType: 'HmacSHA512' };
}

const sendResult = (params) => api().post('/api/payments/vnpay-return').send({ params });

/** Việc của booking (đọc CSDL qua pool của server, chỉ đọc — GET /api/jobs chưa nằm trong file này). */
async function jobsOf(code) {
  const { rows } = await pool.query(
    'SELECT id, kind, staff_id AS "staffId", status FROM jobs WHERE booking_code = $1 ORDER BY id',
    [code],
  );
  return rows;
}

async function bookingStatus(who, code) {
  const res = await who.get(`/api/bookings/${code}`);
  expectStatus(res, 200);
  return res.body.booking;
}

// --- Test ---------------------------------------------------------------------------------------

test('R8 redirect URL is signed', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  await createGs1024(thao, linh);

  // Body có số tiền hoặc loại khoản lạ → 400 (ví dụ của 07-payments.md), không tạo gì.
  const withAmount = await linh.post('/api/bookings/GS-1024/payments', { kind: 'deposit', amount: 1000 });
  expectStatus(withAmount, 400);
  assert.deepEqual(withAmount.body, {
    error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: { amount: 'Giá do hệ thống tính theo gói.' } },
  });
  const badKind = await linh.post('/api/bookings/GS-1024/payments', { kind: 'full' });
  expectStatus(badKind, 400);
  assert.deepEqual(badKind.body, {
    error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: { kind: 'Chọn cọc 30% hoặc phần còn lại 70%.' } },
  });

  const before = Date.now();
  const { payment, redirectUrl, params } = await startDeposit(linh, 'GS-1024');
  const { expiresAt, ...rest } = payment;
  assert.deepEqual(rest, { id: 'PAY-1', bookingCode: 'GS-1024', kind: 'deposit', amount: 540000, status: 'Chờ thanh toán' });
  assert.match(expiresAt, ISO_WITH_ZONE);
  // Hạn = giờ tạo (đồng hồ thật) + 15 phút (C2).
  const expiresMs = Date.parse(expiresAt);
  assert.ok(expiresMs >= before + FIFTEEN_MINUTES - 1000 && expiresMs <= Date.now() + FIFTEEN_MINUTES + 1000, expiresAt);

  // redirectUrl = VNP_URL kèm tham số VNPay 2.1.0.
  assert.ok(redirectUrl.startsWith(`${config.vnpay.url}?`), redirectUrl);
  assert.equal(params.vnp_Version, '2.1.0');
  assert.equal(params.vnp_Command, 'pay');
  assert.equal(params.vnp_TmnCode, config.vnpay.tmnCode);
  assert.equal(params.vnp_Amount, '54000000');
  assert.equal(params.vnp_CurrCode, 'VND');
  assert.equal(params.vnp_OrderInfo, 'Coc 30% GS-1024');
  assert.equal(params.vnp_OrderType, 'other');
  assert.equal(params.vnp_Locale, 'vn');
  assert.equal(params.vnp_ReturnUrl, config.vnpay.returnUrl);
  assert.ok(params.vnp_IpAddr);
  assert.ok(params.vnp_TxnRef && params.vnp_TxnRef !== 'PAY-1', 'vnp_TxnRef phải tách khỏi id');
  assert.match(params.vnp_CreateDate, /^\d{14}$/);
  assert.equal(params.vnp_ExpireDate, vnpDate(expiresMs));
  assert.equal(params.vnp_ExpireDate, vnpDate(Date.UTC(
    Number(params.vnp_CreateDate.slice(0, 4)), Number(params.vnp_CreateDate.slice(4, 6)) - 1, Number(params.vnp_CreateDate.slice(6, 8)),
    Number(params.vnp_CreateDate.slice(8, 10)) - 7, Number(params.vnp_CreateDate.slice(10, 12)), Number(params.vnp_CreateDate.slice(12, 14)),
  ) + FIFTEEN_MINUTES));

  // Chữ ký đúng: ký lại các tham số còn lại bằng VNP_HASH_SECRET cho cùng giá trị.
  const { vnp_SecureHash, vnp_SecureHashType, ...unsigned } = params;
  assert.match(vnp_SecureHash, /^[0-9a-f]{128}$/);
  assert.equal(signVnp(unsigned).vnp_SecureHash, vnp_SecureHash);

  const read = await linh.get('/api/payments/PAY-1');
  expectStatus(read, 200);
  assert.deepEqual(read.body, { payment });
});

test('R8 forged results are refused', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  await createGs1024(thao, linh);
  const { payment, params } = await startDeposit(linh, 'GS-1024');
  const good = vnpayResult(params);

  // Thiếu chữ ký.
  const { vnp_SecureHash, vnp_SecureHashType, ...noHash } = good;
  const missing = await sendResult(noHash);
  expectStatus(missing, 400);
  assert.deepEqual(missing.body, {
    error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: { vnp_SecureHash: 'Thiếu chữ ký VNPay.' } },
  });

  // Kết quả bị sửa sau khi ký (số tiền) → chữ ký sai.
  const tampered = await sendResult({ ...good, vnp_Amount: '100' });
  expectStatus(tampered, 400);
  assert.deepEqual(tampered.body, {
    error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: { vnp_SecureHash: 'Chữ ký VNPay không hợp lệ.' } },
  });

  // Ký đúng nhưng số tiền khác lần thanh toán → 400 fields.vnp_Amount.
  const wrongAmount = await sendResult(vnpayResult(params, { vnp_Amount: '100' }));
  expectStatus(wrongAmount, 400);
  assert.equal(wrongAmount.body.error.code, 'VALIDATION');
  assert.deepEqual(Object.keys(wrongAmount.body.error.fields), ['vnp_Amount']);

  // Ký đúng nhưng mã giao dịch lạ → 404.
  const unknown = await sendResult(vnpayResult(params, { vnp_TxnRef: 'PAY-999-1' }));
  expectStatus(unknown, 404);
  assert.equal(unknown.body.error.code, 'NOT_FOUND');

  // Không đổi gì.
  const read = await linh.get('/api/payments/PAY-1');
  expectStatus(read, 200);
  assert.deepEqual(read.body, { payment });
  const booking = await bookingStatus(linh, 'GS-1024');
  assert.equal(booking.status, 'Chờ cọc 30%');
  assert.deepEqual(booking.payments.deposit, { amount: 540000, status: UNPAID });
  assert.deepEqual(await jobsOf('GS-1024'), []);
});

test('R4 successful deposit holds the slot', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  const ha = as(await login('staff3'));
  // Người chỉnh ảnh khác thợ chụp (C11) để thấy việc Chỉnh ảnh giao đúng người đã chọn.
  await createGs1024(thao, linh, 'u-ha');
  const { params } = await startDeposit(linh, 'GS-1024');

  const res = await sendResult(vnpayResult(params));
  expectStatus(res, 200);
  assert.equal(res.body.payment.id, 'PAY-1');
  assert.equal(res.body.payment.status, 'Thành công');
  assert.deepEqual(res.body.booking, {
    code: 'GS-1024', status: 'Đã đặt lịch',
    payments: { deposit: { amount: 540000, status: PAID }, remainder: { amount: 1260000, status: UNPAID } },
  });
  assert.equal(res.body.slotHeld, true);
  assert.equal(res.body.reason, null);
  assert.equal(typeof res.body.message, 'string');

  const booking = await bookingStatus(linh, 'GS-1024');
  assert.equal(booking.status, 'Đã đặt lịch');
  assert.equal(booking.paid, 540000);

  // Ba việc giao đúng người Admin đã chọn (C11).
  assert.deepEqual(await jobsOf('GS-1024'), [
    { id: 'j-1024-edit', kind: 'Chỉnh ảnh', staffId: 'u-ha', status: 'Chưa bắt đầu' },
    { id: 'j-1024-makeup', kind: 'Makeup', staffId: 'u-mai', status: 'Chưa bắt đầu' },
    { id: 'j-1024-shoot', kind: 'Chụp ảnh', staffId: 'u-tuan', status: 'Chưa bắt đầu' },
  ]);
  // Hà có việc Chỉnh ảnh nên xem được booking (06-bookings.md, C11).
  expectStatus(await ha.get('/api/bookings/GS-1024'), 200);

  // GS-1024 giữ chỗ: Mai và Tuấn bận 13:00–16:00 trong lịch ngày 24/10.
  const day = await thao.get('/api/schedule?date=2026-10-24');
  expectStatus(day, 200);
  assert.ok(day.body.staff.find((s) => s.id === 'u-tuan').busy.some((b) => b.bookingId === 'GS-1024' && b.start === '14:00'));

  // Nhắc lịch: mốc sớm nhất (makeup 13:00 ngày 24/10) − 24 giờ (08-reminders.md).
  const reminders = await linh.get('/api/reminders');
  expectStatus(reminders, 200);
  assert.deepEqual(reminders.body, {
    reminders: [{
      id: 'r-GS-1024', bookingCode: 'GS-1024', milestone: 'Makeup 13:00 · 24/10/2026',
      sendAt: '2026-10-23T13:00:00+07:00', channels: ['email', 'account'], emailStatus: 'Đã lên lịch',
    }],
  });
});

test('R8 the same result twice is applied once', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  await createGs1024(thao, linh);
  const { params } = await startDeposit(linh, 'GS-1024');
  const result = vnpayResult(params);

  const first = await sendResult(result);
  expectStatus(first, 200);
  assert.equal(first.body.slotHeld, true);
  const jobs = await jobsOf('GS-1024');
  const reminders = (await linh.get('/api/reminders')).body.reminders;
  assert.equal(jobs.length, 3);
  assert.equal(reminders.length, 1);

  // Gửi lại đúng kết quả đó: 200 cùng kết quả (hoặc 409), không bao giờ 500, không đổi gì.
  const second = await sendResult(result);
  assert.ok([200, 409].includes(second.status), `${second.status} ${JSON.stringify(second.body)}`);
  if (second.status === 200) assert.deepEqual(second.body, first.body);

  assert.deepEqual(await jobsOf('GS-1024'), jobs);
  const again = await linh.get('/api/reminders');
  expectStatus(again, 200);
  assert.deepEqual(again.body.reminders, reminders);
  const booking = await bookingStatus(linh, 'GS-1024');
  assert.equal(booking.status, 'Đã đặt lịch');
  assert.equal(booking.paid, 540000);
});

test('R8 a failed payment changes nothing', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  await createGs1024(thao, linh);
  const { params } = await startDeposit(linh, 'GS-1024');

  // Khách bấm Hủy trên VNPay: vnp_ResponseCode 24, ký đúng.
  const cancelled = await sendResult(vnpayResult(params, { vnp_ResponseCode: '24', vnp_TransactionStatus: '02' }));
  expectStatus(cancelled, 200);
  assert.equal(cancelled.body.payment.status, 'Thất bại');
  assert.deepEqual(cancelled.body.booking, {
    code: 'GS-1024', status: 'Chờ cọc 30%',
    payments: { deposit: { amount: 540000, status: UNPAID }, remainder: { amount: 1260000, status: UNPAID } },
  });
  assert.equal(cancelled.body.slotHeld, false);
  assert.equal(cancelled.body.reason, null);
  assert.equal(cancelled.body.message, FAILED_DEPOSIT);

  const read = await linh.get('/api/payments/PAY-1');
  expectStatus(read, 200);
  assert.equal(read.body.payment.status, 'Thất bại');
  assert.equal((await bookingStatus(linh, 'GS-1024')).status, 'Chờ cọc 30%');
  assert.deepEqual(await jobsOf('GS-1024'), []);
  const reminders = await linh.get('/api/reminders');
  expectStatus(reminders, 200);
  assert.deepEqual(reminders.body, { reminders: [] });

  // Khoản được giải phóng: tạo lần mới được (không giới hạn số lần).
  const retry = await startDeposit(linh, 'GS-1024');
  assert.equal(retry.payment.id, 'PAY-2');
  assert.equal(retry.payment.status, 'Chờ thanh toán');
  assert.notEqual(retry.params.vnp_TxnRef, params.vnp_TxnRef);
});

test('R4 slot taken in the meantime', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  const bao = as(await login('customer2'));

  // GS-1024 cho Linh; booking thứ hai cùng 14:00, Mai, Tuấn, Phòng B cho Bảo (yêu cầu → hội thoại mới → đề xuất → đồng ý).
  await createGs1024(thao, linh);
  const request = await bao.post('/api/booking-requests', {
    shootType: 'Tốt nghiệp cá nhân', packageId: 'pkg-tn-premium', date: '2026-10-24', shootStart: '14:00', extras: ['makeup'],
  });
  expectStatus(request, 201);
  const second = await bookFromConversation(thao, bao, request.body.conversation.id, 'u-tuan');
  assert.equal(second, 'GS-1025');

  // Linh cọc trước → GS-1024 giữ chỗ.
  const linhPay = await startDeposit(linh, 'GS-1024');
  const held = await sendResult(vnpayResult(linhPay.params));
  expectStatus(held, 200);
  assert.equal(held.body.slotHeld, true);

  // Bảo cọc sau, thành công nhưng giờ đã bị chiếm (PO #8): khoản đã thu được ghi, booking vẫn Chờ cọc 30%.
  const baoPay = await startDeposit(bao, 'GS-1025');
  const taken = await sendResult(vnpayResult(baoPay.params));
  expectStatus(taken, 200);
  assert.equal(taken.body.payment.status, 'Thành công');
  assert.deepEqual(taken.body.booking, {
    code: 'GS-1025', status: 'Chờ cọc 30%',
    payments: { deposit: { amount: 540000, status: PAID }, remainder: { amount: 1260000, status: UNPAID } },
  });
  assert.equal(taken.body.slotHeld, false);
  assert.equal(typeof taken.body.reason, 'string');
  assert.ok(taken.body.reason.includes('GS-1024'), taken.body.reason);
  assert.deepEqual(await jobsOf('GS-1025'), []);
  assert.deepEqual((await bao.get('/api/reminders')).body.reminders.filter((r) => r.bookingCode === 'GS-1025'), []);

  // C1: Thảo đổi GS-1025 sang 16:00 (Mai 15:00–16:00, Tuấn 16:00–18:00 trống) → Đã đặt lịch bằng khoản cọc đã nhận.
  const moved = await thao.patch('/api/bookings/GS-1025', { date: '2026-10-24', shootStart: '16:00' });
  expectStatus(moved, 200);
  assert.equal(moved.body.booking.status, 'Đã đặt lịch');
  assert.equal(moved.body.booking.paid, 540000);
  assert.deepEqual(moved.body.booking.makeup, { start: '15:00', end: '16:00', staff: { id: 'u-mai', name: 'Mai' } });
  assert.deepEqual((await jobsOf('GS-1025')).map((j) => j.id), ['j-1025-edit', 'j-1025-makeup', 'j-1025-shoot']);
  const baoReminders = await bao.get('/api/reminders');
  expectStatus(baoReminders, 200);
  const r1025 = baoReminders.body.reminders.find((r) => r.bookingCode === 'GS-1025');
  assert.ok(r1025, JSON.stringify(baoReminders.body));
  assert.equal(r1025.milestone, 'Makeup 15:00 · 24/10/2026');
  assert.equal(r1025.sendAt, '2026-10-23T15:00:00+07:00');
});

test('R8 a pending payment blocks changes', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  await createGs1024(thao, linh);
  const { payment, params } = await startDeposit(linh, 'GS-1024');
  const until = vnClock(payment.expiresAt);

  // Đang có lần cùng loại còn hạn → không tạo lần mới.
  const again = await linh.post('/api/bookings/GS-1024/payments', { kind: 'deposit' });
  expectStatus(again, 409);
  assert.equal(again.body.error.code, 'CONFLICT');
  assert.ok(again.body.error.message.startsWith(`Bạn đang có một lần thanh toán đến ${until}.`), again.body.error.message);

  // Admin không hủy, không đổi giờ trong lúc khách thanh toán (C2, C3).
  const cancel = await thao.post('/api/bookings/GS-1024/cancel');
  expectStatus(cancel, 409);
  assert.deepEqual(cancel.body, {
    error: { code: 'CONFLICT', message: `Khách đang thanh toán GS-1024, đến ${until} mới hủy được.`, fields: {} },
  });
  const patch = await thao.patch('/api/bookings/GS-1024', { date: '2026-10-24', shootStart: '15:00' });
  expectStatus(patch, 409);
  assert.deepEqual(patch.body, {
    error: { code: 'CONFLICT', message: `Khách đang thanh toán GS-1024, đến ${until} mới đổi giờ được.`, fields: {} },
  });

  // Kết quả ký đúng nhưng vnp_PayDate sau hạn, booking chưa hủy → 409, không đổi gì (C2).
  const late = await sendResult(vnpayResult(params, { vnp_PayDate: vnpDate(Date.parse(payment.expiresAt) + 60 * 1000) }));
  expectStatus(late, 409);
  assert.deepEqual(late.body, EXPIRED);

  const read = await linh.get('/api/payments/PAY-1');
  expectStatus(read, 200);
  assert.deepEqual(read.body, { payment });
  const booking = await bookingStatus(linh, 'GS-1024');
  assert.equal(booking.status, 'Chờ cọc 30%');
  assert.equal(booking.shoot.start, '14:00');
  assert.deepEqual(booking.payments.deposit, { amount: 540000, status: UNPAID });
  assert.deepEqual(await jobsOf('GS-1024'), []);
});

test("S4 only the booking's customer pays", async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  const bao = as(await login('customer2'));
  await createGs1024(thao, linh);

  // Khách khác → 403 (ví dụ của 07-payments.md); Admin cũng không trả thay khách.
  const other = await bao.post('/api/bookings/GS-1024/payments', { kind: 'deposit' });
  expectStatus(other, 403);
  assert.deepEqual(other.body, { error: { code: 'FORBIDDEN', message: 'Bạn không có quyền thanh toán booking này.', fields: {} } });
  const admin = await thao.post('/api/bookings/GS-1024/payments', { kind: 'deposit' });
  expectStatus(admin, 403);
  assert.equal(admin.body.error.code, 'FORBIDDEN');

  // Không token → 401.
  const anonymous = await api().post('/api/bookings/GS-1024/payments').send({ kind: 'deposit' });
  expectStatus(anonymous, 401);
  assert.equal(anonymous.body.error.code, 'UNAUTHENTICATED');

  // Các lần bị từ chối không tạo gì: lần của Linh vẫn là PAY-1.
  const { payment } = await startDeposit(linh, 'GS-1024');
  assert.equal(payment.id, 'PAY-1');

  // Khách khác không đọc được lần thanh toán của Linh; không token → 401.
  const peek = await bao.get('/api/payments/PAY-1');
  expectStatus(peek, 403);
  assert.equal(peek.body.error.code, 'FORBIDDEN');
  expectStatus(await api().get('/api/payments/PAY-1'), 401);
});
