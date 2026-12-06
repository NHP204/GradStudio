// R9 (email nhắc lịch: gửi đúng một lần, booking hủy không có nhắc, nhắc nằm trong tài khoản khách) —
// docs/api/08-reminders.md, 06-bookings.md (PATCH, cancel), 07-payments.md; README mục 3, 4, 5;
// PO PA#3 số 3; PO PA#4 C12, C13.
// Gửi nhắc: sendDueReminders({ transport }) → { sent, failed } (services/reminders.js, dùng bởi npm run reminders).
// transport là transport giả kiểu nodemailer (object có sendMail): ghi lại thư, hoặc ném lỗi — không gửi SMTP thật.
// "Hôm nay" là APP_NOW của .env.example: 2026-10-23T14:00:00+07:00. Cọc thành công ký bằng helpers.signVnp như cặp R8.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import config, { appNow } from '../src/config.js';
import { sendDueReminders } from '../src/services/reminders.js';
import { api, resetDb, closeDb, login, signVnp } from './helpers.js';

after(closeDb);

// --- Giá trị của hợp đồng ----------------------------------------------------------------------

const APP_NOW = '2026-10-23T14:00:00+07:00';
const LINH_EMAIL = 'linh@gradstudio.test';
const PREMIUM_SLOT = {
  date: '2026-10-24', shootStart: '14:00', packageId: 'pkg-tn-premium', extras: ['makeup'], staffIds: ['u-mai', 'u-tuan'], roomId: 'room-b',
};
const SCHEDULED = 'Đã lên lịch';
const SENT = 'Đã gửi';
const FAILED = 'Gửi lỗi';
const CHANNELS = ['email', 'account'];

// Nhắc r-GS-1024 sau khi cọc (08-reminders.md): makeup 13:00 ngày 24/10 − 24 giờ.
const R_GS_1024 = {
  id: 'r-GS-1024', bookingCode: 'GS-1024', milestone: 'Makeup 13:00 · 24/10/2026',
  sendAt: '2026-10-23T13:00:00+07:00', channels: CHANNELS, emailStatus: SCHEDULED,
};

// Ví dụ của Bảo (08-reminders.md, GET /api/reminders).
const BAO_REMINDERS = [
  { id: 'r-GS-1020', bookingCode: 'GS-1020', milestone: 'Chụp ảnh 09:00 · 17/10/2026',
    sendAt: '2026-10-16T09:00:00+07:00', channels: CHANNELS, emailStatus: SENT },
  { id: 'r-GS-1023', bookingCode: 'GS-1023', milestone: 'Makeup 08:00 · 24/10/2026',
    sendAt: '2026-10-23T08:00:00+07:00', channels: CHANNELS, emailStatus: SENT },
];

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

/** Điều kiện của cả file: APP_NOW và STUDIO_ADDRESS theo server/.env.example. */
function checkEnvironment() {
  assert.equal(appNow().getTime(), Date.parse(APP_NOW), `APP_NOW phải là ${APP_NOW} (server/.env.example)`);
  assert.ok(config.studioAddress, 'Thiếu STUDIO_ADDRESS trong môi trường test (server/.env.example)');
}

/** Thời điểm theo giờ Việt Nam (GMT+7), dạng yyyyMMddHHmmss của VNPay. */
function vnpDate(ms) {
  return new Date(ms + 7 * 60 * 60 * 1000).toISOString().replace(/[-:T]/g, '').slice(0, 14);
}

/** GS-1024 qua API (08-reminders.md, Chuẩn bị): đề xuất p-1, Linh đồng ý, Thảo tạo booking. */
async function createGs1024(thao, linh) {
  const proposed = await thao.post('/api/conversations/c-linh/proposals', PREMIUM_SLOT);
  expectStatus(proposed, 201);
  assert.equal(proposed.body.proposal.id, 'p-1');
  expectStatus(await linh.post('/api/proposals/p-1/answer', { answer: 'accept' }), 200);
  const created = await thao.post('/api/bookings', {
    conversationId: 'c-linh', proposalId: 'p-1', packageId: 'pkg-tn-premium', shootType: 'Tốt nghiệp cá nhân',
    extras: ['makeup'], makeupStaffId: 'u-mai', shootStaffId: 'u-tuan', editStaffId: 'u-tuan', roomId: 'room-b',
  });
  expectStatus(created, 201);
  assert.equal(created.body.booking.code, 'GS-1024');
  assert.equal(created.body.booking.status, 'Chờ cọc 30%');
}

/** Linh cọc GS-1024 thành công: tạo lần thanh toán, gửi kết quả VNPay ký đúng (như cặp R8) → Đã đặt lịch. */
async function payDeposit(linh) {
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
  const res = await api().post('/api/payments/vnpay-return').send({ params });
  expectStatus(res, 200);
  assert.equal(res.body.payment.status, 'Thành công');
  assert.equal(res.body.booking.status, 'Đã đặt lịch');
  assert.equal(res.body.slotHeld, true);
}

/** Đặt lịch GS-1024 tới lúc có nhắc r-GS-1024 Đã lên lịch. */
async function bookedGs1024() {
  await resetDb();
  checkEnvironment();
  const thao = as(await login('thao'));
  const linh = as(await login('linh'));
  await createGs1024(thao, linh);
  await payDeposit(linh);
  return { thao, linh };
}

/** Transport giả: ghi lại mọi thư (sendMail trả promise như nodemailer, và gọi callback nếu có). */
function recordingTransport() {
  const mails = [];
  return {
    mails,
    sendMail(message, callback) {
      mails.push(message);
      const info = { messageId: `<test-${mails.length}@gradstudio.test>`, accepted: [String(message?.to)], rejected: [] };
      if (typeof callback === 'function') callback(null, info);
      return Promise.resolve(info);
    },
  };
}

/** Transport giả luôn lỗi (ví dụ máy chủ SMTP từ chối). */
function failingTransport() {
  const attempts = [];
  return {
    attempts,
    sendMail(message, callback) {
      attempts.push(message);
      const error = new Error('SMTP 554: từ chối thư (transport giả của test)');
      if (typeof callback === 'function') callback(error);
      return Promise.reject(error);
    },
  };
}

/** Người nhận của thư dạng chuỗi (to có thể là chuỗi, mảng hay {name, address}). */
const recipients = (mail) => JSON.stringify(mail.to ?? '');
/** Toàn bộ chữ người nhận đọc được: tiêu đề, text, html. */
const mailText = (mail) => [mail.subject, mail.text, mail.html].filter((s) => typeof s === 'string').join('\n');
const mailsAbout = (mails, code) => mails.filter((m) => mailText(m).includes(code));

async function remindersOf(customer) {
  const res = await customer.get('/api/reminders');
  expectStatus(res, 200);
  return res.body.reminders;
}

// --- Test ---------------------------------------------------------------------------------------

test('R9 a due reminder is e-mailed once', async () => {
  const { linh } = await bookedGs1024();
  // Nhắc hiện ngay trong tài khoản, Đã lên lịch; sendAt 23/10 13:00 ≤ APP_NOW 23/10 14:00 → đến hạn.
  assert.deepEqual(await remindersOf(linh), [R_GS_1024]);

  const transport = recordingTransport();
  const result = await sendDueReminders({ transport });
  assert.deepEqual(result, { sent: 1, failed: 0 });
  assert.equal(transport.mails.length, 1);
  const [mail] = transport.mails;
  assert.ok(recipients(mail).includes(LINH_EMAIL), `thư phải tới ${LINH_EMAIL}: ${recipients(mail)}`);
  const text = mailText(mail);
  assert.ok(text.includes('GS-1024'), `thư phải nêu mã booking:\n${text}`);
  assert.ok(text.includes('Makeup 13:00 · 24/10/2026'), `thư phải nêu giờ của mốc sớm nhất:\n${text}`);
  assert.ok(text.includes(`GradStudio, Phòng B — ${config.studioAddress}`), `thư phải nêu địa điểm:\n${text}`);

  // Cùng nhắc đó trong tài khoản Linh, giờ là Đã gửi.
  assert.deepEqual(await remindersOf(linh), [{ ...R_GS_1024, emailStatus: SENT }]);

  // Chạy lại: không gửi gì mới (mỗi nhắc đúng một lần).
  const again = recordingTransport();
  assert.deepEqual(await sendDueReminders({ transport: again }), { sent: 0, failed: 0 });
  assert.deepEqual(again.mails, []);
  assert.deepEqual(await remindersOf(linh), [{ ...R_GS_1024, emailStatus: SENT }]);
});

test('R9 a cancelled booking gets none', async () => {
  const { thao, linh } = await bookedGs1024();
  assert.deepEqual(await remindersOf(linh), [R_GS_1024]);

  // Cọc đã Thành công, không còn lần Chờ thanh toán → Thảo hủy được (PO #3).
  const cancelled = await thao.post('/api/bookings/GS-1024/cancel');
  expectStatus(cancelled, 200);
  assert.equal(cancelled.body.booking.status, 'Đã hủy');

  // Nhắc bị xoá khỏi tài khoản và không bao giờ được gửi, dù sendAt đã đến hạn.
  assert.deepEqual((await remindersOf(linh)).filter((r) => r.bookingCode === 'GS-1024'), []);
  const transport = recordingTransport();
  const result = await sendDueReminders({ transport });
  assert.deepEqual(result, { sent: 0, failed: 0 });
  assert.deepEqual(mailsAbout(transport.mails, 'GS-1024'), []);
  assert.deepEqual(transport.mails.filter((m) => recipients(m).includes(LINH_EMAIL)), []);
  assert.deepEqual(await remindersOf(linh), []);
});

test('R9 reschedule recomputes', async () => {
  const { thao, linh } = await bookedGs1024();
  assert.deepEqual(await remindersOf(linh), [R_GS_1024]);

  // Nhắc Đã lên lịch + đổi giờ sang chụp 16:00 (makeup 15:00): sửa tại chỗ, cùng id, sendAt mới (C12).
  const later = await thao.patch('/api/bookings/GS-1024', { date: '2026-10-24', shootStart: '16:00' });
  expectStatus(later, 200);
  assert.equal(later.body.booking.status, 'Đã đặt lịch');
  assert.equal(later.body.booking.makeup.start, '15:00');
  assert.deepEqual(await remindersOf(linh), [{
    ...R_GS_1024, milestone: 'Makeup 15:00 · 24/10/2026', sendAt: '2026-10-23T15:00:00+07:00',
  }]);

  // Nhắc theo giờ cũ (đã đến hạn) không còn được gửi; nhắc mới (23/10 15:00) chưa đến hạn.
  const none = recordingTransport();
  assert.deepEqual(await sendDueReminders({ transport: none }), { sent: 0, failed: 0 });
  assert.deepEqual(none.mails, []);
  assert.equal((await remindersOf(linh))[0].emailStatus, SCHEDULED);

  // Đổi về 14:00: vẫn cùng nhắc r-GS-1024, đến hạn lại → gửi một thư theo giờ mới nhất.
  expectStatus(await thao.patch('/api/bookings/GS-1024', { date: '2026-10-24', shootStart: '14:00' }), 200);
  assert.deepEqual(await remindersOf(linh), [R_GS_1024]);
  const first = recordingTransport();
  assert.deepEqual(await sendDueReminders({ transport: first }), { sent: 1, failed: 0 });
  assert.equal(first.mails.length, 1);
  assert.ok(mailText(first.mails[0]).includes('Makeup 13:00 · 24/10/2026'), mailText(first.mails[0]));
  assert.deepEqual(await remindersOf(linh), [{ ...R_GS_1024, emailStatus: SENT }]);

  // Nhắc Đã gửi + đổi giờ sang chụp 15:00 (makeup 14:00): nhắc cũ giữ nguyên, thêm nhắc mới r-GS-1024-2 (C12).
  expectStatus(await thao.patch('/api/bookings/GS-1024', { date: '2026-10-24', shootStart: '15:00' }), 200);
  const second = {
    id: 'r-GS-1024-2', bookingCode: 'GS-1024', milestone: 'Makeup 14:00 · 24/10/2026',
    sendAt: '2026-10-23T14:00:00+07:00', channels: CHANNELS, emailStatus: SCHEDULED,
  };
  assert.deepEqual(await remindersOf(linh), [{ ...R_GS_1024, emailStatus: SENT }, second]);

  // sendAt mới = APP_NOW → đến hạn: khách nhận thêm đúng một email theo giờ mới; nhắc cũ không gửi lại.
  const extra = recordingTransport();
  assert.deepEqual(await sendDueReminders({ transport: extra }), { sent: 1, failed: 0 });
  assert.equal(extra.mails.length, 1);
  assert.ok(recipients(extra.mails[0]).includes(LINH_EMAIL), recipients(extra.mails[0]));
  assert.ok(mailText(extra.mails[0]).includes('Makeup 14:00 · 24/10/2026'), mailText(extra.mails[0]));
  assert.deepEqual(await remindersOf(linh), [{ ...R_GS_1024, emailStatus: SENT }, { ...second, emailStatus: SENT }]);
});

test('R9 a send failure is recorded', async () => {
  const { linh } = await bookedGs1024();

  // Gửi lỗi → nhắc Gửi lỗi, vẫn hiện trong tài khoản (C13).
  const broken = failingTransport();
  assert.deepEqual(await sendDueReminders({ transport: broken }), { sent: 0, failed: 1 });
  assert.equal(broken.attempts.length, 1);
  assert.ok(recipients(broken.attempts[0]).includes(LINH_EMAIL), recipients(broken.attempts[0]));
  assert.deepEqual(await remindersOf(linh), [{ ...R_GS_1024, emailStatus: FAILED }]);

  // Gửi lỗi là trạng thái cuối: lần chạy sau với transport bình thường không gửi lại.
  const transport = recordingTransport();
  assert.deepEqual(await sendDueReminders({ transport }), { sent: 0, failed: 0 });
  assert.deepEqual(transport.mails, []);
  assert.deepEqual(await remindersOf(linh), [{ ...R_GS_1024, emailStatus: FAILED }]);
});

test('R9 reminders belong to their customer', async () => {
  const { linh } = await bookedGs1024();
  const transport = recordingTransport();
  assert.deepEqual(await sendDueReminders({ transport }), { sent: 1, failed: 0 });
  assert.deepEqual(await remindersOf(linh), [{ ...R_GS_1024, emailStatus: SENT }]);

  // Bảo (customer2) chỉ thấy nhắc của booking của mình (ví dụ của 08-reminders.md), không có nhắc của Linh.
  const bao = as(await login('customer2'));
  const baoReminders = await remindersOf(bao);
  assert.deepEqual(baoReminders.filter((r) => r.bookingCode === 'GS-1024'), []);
  assert.deepEqual(baoReminders, BAO_REMINDERS);

  // Admin không có nhắc lịch khách → 403 (ví dụ của 08-reminders.md); không token → 401.
  const thao = as(await login('thao'));
  const admin = await thao.get('/api/reminders');
  expectStatus(admin, 403);
  assert.deepEqual(admin.body, { error: { code: 'FORBIDDEN', message: 'Chỉ khách có nhắc lịch.', fields: {} } });
  const anonymous = await api().get('/api/reminders');
  expectStatus(anonymous, 401);
  assert.equal(anonymous.body.error.code, 'UNAUTHENTICATED');
});
