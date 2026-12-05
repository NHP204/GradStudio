// Hội thoại, tin nhắn, yêu cầu đặt chụp — docs/api/03-conversations.md.
// PO PA#3 số 4 (trạng thái tự chuyển), số 6 (giá do máy chủ tính); PO PA#4 A5, B2, C6 (tin nối vào đâu); rubric S4.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, resetDb, closeDb, login } from './helpers.js';

after(closeDb);

const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

// --- Giá trị của các ví dụ trong 03-conversations.md -------------------------------------------

const LINH = { id: 'u-linh', name: 'Nguyễn Thùy Linh', role: 'customer' };
const BAO = { id: 'u-bao', name: 'Hồ Gia Bảo', role: 'customer' };
const THAO = { id: 'u-thao', name: 'Thảo', role: 'admin' };

const C_LINH_SUMMARY = {
  id: 'c-linh', customer: { id: 'u-linh', name: 'Nguyễn Thùy Linh', note: null }, status: 'Đang tư vấn', bookingId: null,
  lastMessage: { id: 'm-linh-2', type: 'text', from: THAO, text: 'Để mình kiểm tra lịch cho bạn nhé', sentAt: '2026-10-22T17:25:00+07:00' },
  updatedAt: '2026-10-22T17:25:00+07:00',
};

const ALL_SUMMARIES = [
  C_LINH_SUMMARY,
  {
    id: 'c-khoa', customer: { id: 'u-khoa', name: 'Trần Minh Khoa', note: null }, status: 'Chưa trả lời', bookingId: null,
    lastMessage: { id: 'm-khoa-1', type: 'text', from: { id: 'u-khoa', name: 'Trần Minh Khoa', role: 'customer' }, text: 'Chụp chân dung CV mất bao lâu ạ?', sentAt: '2026-10-22T16:05:00+07:00' },
    updatedAt: '2026-10-22T16:05:00+07:00',
  },
  {
    id: 'c-han', customer: { id: 'u-han', name: 'Lê Ngọc Hân', note: null }, status: 'Chưa trả lời', bookingId: null,
    lastMessage: { id: 'm-han-1', type: 'text', from: { id: 'u-han', name: 'Lê Ngọc Hân', role: 'customer' }, text: 'Gói gia đình 4 người giá sao ạ?', sentAt: '2026-10-22T15:40:00+07:00' },
    updatedAt: '2026-10-22T15:40:00+07:00',
  },
  {
    id: 'c-trang', customer: { id: 'u-trang', name: 'Đỗ Thu Trang', note: null }, status: 'Đã chốt lịch', bookingId: 'GS-1022',
    lastMessage: { id: 'm-trang-4', type: 'text', from: { id: 'u-trang', name: 'Đỗ Thu Trang', role: 'customer' }, text: 'Em đồng ý giờ chị đề xuất ạ.', sentAt: '2026-10-21T10:00:00+07:00' },
    updatedAt: '2026-10-21T10:00:00+07:00',
  },
  {
    id: 'c-bao', customer: { id: 'u-bao', name: 'Hồ Gia Bảo', note: 'Lớp 12A3' }, status: 'Đã chốt lịch', bookingId: 'GS-1023',
    lastMessage: { id: 'm-bao-5', type: 'text', from: BAO, text: 'Dạ lớp em đồng ý giờ đó ạ.', sentAt: '2026-10-20T20:15:00+07:00' },
    updatedAt: '2026-10-20T20:15:00+07:00',
  },
  {
    id: 'c-bao-cv', customer: { id: 'u-bao', name: 'Hồ Gia Bảo', note: 'Lớp 12A3' }, status: 'Đã chốt lịch', bookingId: 'GS-1020',
    lastMessage: { id: 'm-bao-cv-4', type: 'text', from: BAO, text: 'Dạ em chốt lịch 09:00 ạ.', sentAt: '2026-10-12T21:00:00+07:00' },
    updatedAt: '2026-10-12T21:00:00+07:00',
  },
  {
    id: 'c-hoanganh', customer: { id: 'u-hoanganh', name: 'Phạm Hoàng Anh', note: null }, status: 'Hoàn thành', bookingId: 'GS-1021',
    lastMessage: { id: 'm-hoanganh-6', type: 'text', from: { id: 'u-hoanganh', name: 'Phạm Hoàng Anh', role: 'customer' }, text: 'Em nhận ảnh rồi, cảm ơn studio nhiều ạ!', sentAt: '2026-10-10T09:00:00+07:00' },
    updatedAt: '2026-10-10T09:00:00+07:00',
  },
];

const C_LINH_DETAIL = {
  id: 'c-linh',
  customer: { id: 'u-linh', name: 'Nguyễn Thùy Linh', note: null },
  status: 'Đang tư vấn',
  bookingId: null,
  updatedAt: '2026-10-22T17:25:00+07:00',
  messages: [
    { id: 'm-linh-1', type: 'text', from: LINH, text: 'Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?', sentAt: '2026-10-22T17:20:00+07:00', request: null, proposal: null },
    { id: 'm-linh-2', type: 'text', from: THAO, text: 'Để mình kiểm tra lịch cho bạn nhé', sentAt: '2026-10-22T17:25:00+07:00', request: null, proposal: null },
  ],
};

const LINH_REQUEST_BODY = { shootType: 'Tốt nghiệp cá nhân', packageId: 'pkg-tn-premium', date: '2026-10-24', shootStart: '09:00', extras: ['makeup'] };
const BAO_REQUEST_BODY = { shootType: 'Tốt nghiệp cá nhân', packageId: 'pkg-tn-premium', date: '2026-11-14', shootStart: '09:00', extras: [], note: 'Em muốn chụp thêm ảnh tốt nghiệp cá nhân.' };

const UNAUTHENTICATED = { error: { code: 'UNAUTHENTICATED', message: 'Vui lòng đăng nhập.', fields: {} } };
const EMPTY_TEXT = { error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: { text: 'Vui lòng nhập tin nhắn (1–1000 ký tự).' } } };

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

/** Tin vừa tạo: so mọi trường trừ sentAt (máy chủ tạo), sentAt là ISO có múi giờ. */
function assertNewMessage(actual, expected) {
  const { sentAt, ...rest } = actual;
  assert.match(sentAt, ISO_WITH_ZONE);
  assert.deepEqual(rest, expected);
}

/** {id, status, updatedAt} của hội thoại sau khi gửi. */
function assertConversationRef(actual, { id, status }) {
  assert.deepEqual(Object.keys(actual).sort(), ['id', 'status', 'updatedAt']);
  if (id !== undefined) assert.equal(actual.id, id);
  assert.equal(actual.status, status);
  assert.match(actual.updatedAt, ISO_WITH_ZONE);
}

// --- Test ---------------------------------------------------------------------------------------

test('CONV lists', async () => {
  await resetDb();
  const linh = as(await login('linh'));
  const thao = as(await login('thao'));

  const linhList = await linh.get('/api/conversations');
  expectStatus(linhList, 200);
  assert.deepEqual(linhList.body, { conversations: [C_LINH_SUMMARY] });

  const thaoList = await thao.get('/api/conversations');
  expectStatus(thaoList, 200);
  assert.deepEqual(thaoList.body, { conversations: ALL_SUMMARIES });

  for (const who of [thao, linh]) {
    const detail = await who.get('/api/conversations/c-linh');
    expectStatus(detail, 200);
    assert.deepEqual(detail.body, { conversation: C_LINH_DETAIL });
  }
});

test('CONV messages and automatic status', async () => {
  await resetDb();
  const linh = as(await login('linh'));
  const thao = as(await login('thao'));

  // PO #4: Admin trả lời lần đầu → c-khoa tự sang Đang tư vấn.
  const reply = await thao.post('/api/conversations/c-khoa/messages', { text: 'Khoảng 45 phút bạn nhé.' });
  expectStatus(reply, 201);
  assertNewMessage(reply.body.message, { id: 'm-khoa-2', type: 'text', from: THAO, text: 'Khoảng 45 phút bạn nhé.', request: null, proposal: null });
  assertConversationRef(reply.body.conversation, { id: 'c-khoa', status: 'Đang tư vấn' });

  const khoa = await thao.get('/api/conversations/c-khoa');
  expectStatus(khoa, 200);
  assert.equal(khoa.body.conversation.status, 'Đang tư vấn');
  assert.deepEqual(khoa.body.conversation.messages.map((m) => m.id), ['m-khoa-1', 'm-khoa-2']);

  // Khách gửi tin 1 và 1000 ký tự (sau khi bỏ khoảng trắng hai đầu) → 201; trạng thái không đổi.
  const short = await linh.post('/api/conversations/c-linh/messages', { text: 'A' });
  expectStatus(short, 201);
  assertNewMessage(short.body.message, { id: 'm-linh-3', type: 'text', from: LINH, text: 'A', request: null, proposal: null });
  assertConversationRef(short.body.conversation, { id: 'c-linh', status: 'Đang tư vấn' });

  const longText = 'x'.repeat(1000);
  const long = await linh.post('/api/conversations/c-linh/messages', { text: `  ${longText}  ` });
  expectStatus(long, 201);
  assert.equal(long.body.message.id, 'm-linh-4');
  assert.equal(long.body.message.text, longText);

  // Rỗng hoặc 1001 ký tự → 400 fields.text, không lưu tin.
  const empty = await linh.post('/api/conversations/c-linh/messages', { text: '' });
  expectStatus(empty, 400);
  assert.deepEqual(empty.body, EMPTY_TEXT);

  const tooLong = await linh.post('/api/conversations/c-linh/messages', { text: 'x'.repeat(1001) });
  expectStatus(tooLong, 400);
  assert.equal(tooLong.body.error.code, 'VALIDATION');
  assert.deepEqual(Object.keys(tooLong.body.error.fields), ['text']);
  assert.equal(typeof tooLong.body.error.fields.text, 'string');

  const after = await linh.get('/api/conversations/c-linh');
  expectStatus(after, 200);
  assert.equal(after.body.conversation.status, 'Đang tư vấn');
  assert.deepEqual(after.body.conversation.messages.map((m) => m.id), ['m-linh-1', 'm-linh-2', 'm-linh-3', 'm-linh-4']);
});

test('CONV completed conversation', async () => {
  await resetDb();
  const thao = as(await login('thao'));

  // Ca khách nhắn vào hội thoại Hoàn thành → 409 (và POST /api/messages của khách đó mở hội thoại mới) không kiểm ở đây:
  // seed không có khách demo nào sở hữu hội thoại Hoàn thành (c-hoanganh thuộc u-hoanganh, không có tài khoản).
  // Ca đó nằm trong test photos/receive, sau khi customer2 Nhận ảnh GS-1020 (c-bao-cv → Hoàn thành).

  // Admin vẫn nhắn được vào hội thoại Hoàn thành; trạng thái giữ nguyên.
  const text = 'Cảm ơn bạn đã chọn studio, hẹn gặp lại nhé.';
  const res = await thao.post('/api/conversations/c-hoanganh/messages', { text });
  expectStatus(res, 201);
  assertNewMessage(res.body.message, { id: 'm-hoanganh-7', type: 'text', from: THAO, text, request: null, proposal: null });
  assertConversationRef(res.body.conversation, { id: 'c-hoanganh', status: 'Hoàn thành' });

  const detail = await thao.get('/api/conversations/c-hoanganh');
  expectStatus(detail, 200);
  assert.equal(detail.body.conversation.status, 'Hoàn thành');
  assert.equal(detail.body.conversation.bookingId, 'GS-1021');
  assert.equal(detail.body.conversation.messages.at(-1).id, 'm-hoanganh-7');
});

test('CONV routing from the service page', async () => {
  await resetDb();
  const linh = as(await login('linh'));
  const bao = as(await login('customer2'));
  const thao = as(await login('thao'));

  // Linh: c-linh chưa có booking → tin nối vào c-linh.
  const linhMsg = await linh.post('/api/messages', { text: 'Studio cho em gửi xe ở đâu ạ?' });
  expectStatus(linhMsg, 201);
  assertNewMessage(linhMsg.body.message, { id: 'm-linh-3', type: 'text', from: LINH, text: 'Studio cho em gửi xe ở đâu ạ?', request: null, proposal: null });
  assertConversationRef(linhMsg.body.conversation, { id: 'c-linh', status: 'Đang tư vấn' });

  // Bảo: c-bao (GS-1023) và c-bao-cv (GS-1020) đã có booking → yêu cầu mở hội thoại mới.
  const request = await bao.post('/api/booking-requests', BAO_REQUEST_BODY);
  expectStatus(request, 201);
  const newId = request.body.conversation.id;
  assert.equal(typeof newId, 'string');
  assert.ok(!['c-bao', 'c-bao-cv'].includes(newId), `yêu cầu vào ${newId}, phải là hội thoại mới`);
  assertConversationRef(request.body.conversation, { status: 'Chưa trả lời' });
  const { id: requestMessageId, ...requestMessage } = request.body.message;
  assert.equal(typeof requestMessageId, 'string');
  assertNewMessage(requestMessage, {
    type: 'request', from: BAO, text: 'Em muốn chụp thêm ảnh tốt nghiệp cá nhân.',
    request: {
      id: 'br-1', shootType: 'Tốt nghiệp cá nhân', packageId: 'pkg-tn-premium', packageName: 'Gói Tốt nghiệp Premium',
      date: '2026-11-14', shootStart: '09:00', makeupStart: null, extras: [], note: 'Em muốn chụp thêm ảnh tốt nghiệp cá nhân.',
    },
    proposal: null,
  });

  // Ngay sau đó Bảo nhắn từ trang dịch vụ → vào hội thoại chưa có booking vừa mở, không vào c-bao.
  const text = 'Em đi một mình, có cần đặt thêm makeup không ạ?';
  const baoMsg = await bao.post('/api/messages', { text, conversationId: 'c-bao' });
  expectStatus(baoMsg, 201);
  assertConversationRef(baoMsg.body.conversation, { id: newId, status: 'Chưa trả lời' });
  const { id: baoMessageId, ...baoMessage } = baoMsg.body.message;
  assert.equal(typeof baoMessageId, 'string');
  assertNewMessage(baoMessage, { type: 'text', from: BAO, text, request: null, proposal: null });

  const opened = await bao.get(`/api/conversations/${newId}`);
  expectStatus(opened, 200);
  assert.equal(opened.body.conversation.customer.id, 'u-bao');
  assert.equal(opened.body.conversation.bookingId, null);
  assert.deepEqual(opened.body.conversation.messages.map((m) => m.id), [requestMessageId, baoMessageId]);

  const baoList = await bao.get('/api/conversations');
  expectStatus(baoList, 200);
  assert.deepEqual(baoList.body.conversations.map((c) => c.id), [newId, 'c-bao', 'c-bao-cv']);

  // Admin không dùng được endpoint này.
  const admin = await thao.post('/api/messages', { text: 'Xin chào' });
  expectStatus(admin, 403);
  assert.deepEqual(admin.body, {
    error: { code: 'FORBIDDEN', message: 'Chỉ khách gửi tin từ trang dịch vụ. Admin nhắn trong từng hội thoại.', fields: {} },
  });
});

test('CONV booking request validation', async () => {
  await resetDb();
  const linh = as(await login('linh'));

  const { date, ...withoutDate } = LINH_REQUEST_BODY;
  const missingDate = await linh.post('/api/booking-requests', withoutDate);
  expectStatus(missingDate, 400);
  assert.deepEqual(missingDate.body, {
    error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: { date: 'Vui lòng chọn ngày chụp.' } },
  });

  // README mục 3, Trường giá.
  const withPrice = await linh.post('/api/booking-requests', { ...LINH_REQUEST_BODY, price: 1 });
  expectStatus(withPrice, 400);
  assert.equal(withPrice.body.error.code, 'VALIDATION');
  assert.deepEqual(withPrice.body.error.fields, { price: 'Giá do hệ thống tính theo gói.' });

  // Yêu cầu hợp lệ: các lần bị từ chối không tạo gì (br-1, m-linh-3 vẫn là số đầu tiên).
  const ok = await linh.post('/api/booking-requests', LINH_REQUEST_BODY);
  expectStatus(ok, 201);
  assertNewMessage(ok.body.message, {
    id: 'm-linh-3', type: 'request', from: LINH, text: '',
    request: {
      id: 'br-1', shootType: 'Tốt nghiệp cá nhân', packageId: 'pkg-tn-premium', packageName: 'Gói Tốt nghiệp Premium',
      date: '2026-10-24', shootStart: '09:00', makeupStart: '08:00', extras: ['makeup'], note: '',
    },
    proposal: null,
  });
  assertConversationRef(ok.body.conversation, { id: 'c-linh', status: 'Đang tư vấn' });
});

test('S4 conversations are private', async () => {
  await resetDb();
  const bao = as(await login('customer2'));
  const linh = as(await login('linh'));
  const thao = as(await login('thao'));
  const mai = as(await login('mai'));

  // Chủ hội thoại vẫn mở được.
  const own = await linh.get('/api/conversations/c-linh');
  expectStatus(own, 200);

  // customer2 không xem, không nhắn được vào c-linh (hợp đồng: 403 khi không phải chủ).
  const read = await bao.get('/api/conversations/c-linh');
  expectStatus(read, 403);
  assert.equal(read.body.error.code, 'FORBIDDEN');
  assert.deepEqual(read.body.error.fields, {});
  assert.equal(read.body.conversation, undefined);

  const write = await bao.post('/api/conversations/c-linh/messages', { text: 'Tin của người khác' });
  expectStatus(write, 403);
  assert.equal(write.body.error.code, 'FORBIDDEN');

  // Không token → 401.
  const noTokenList = await api().get('/api/conversations');
  expectStatus(noTokenList, 401);
  assert.deepEqual(noTokenList.body, UNAUTHENTICATED);
  expectStatus(await api().get('/api/conversations/c-linh'), 401);
  expectStatus(await api().post('/api/conversations/c-linh/messages').send({ text: 'Không token' }), 401);

  // Nhân viên không có quyền với hội thoại.
  expectStatus(await mai.get('/api/conversations'), 403);

  // c-linh không có tin mới.
  const detail = await thao.get('/api/conversations/c-linh');
  expectStatus(detail, 200);
  assert.deepEqual(detail.body, { conversation: C_LINH_DETAIL });

  // Danh sách của customer2 chỉ có hội thoại của Bảo.
  const list = await bao.get('/api/conversations');
  expectStatus(list, 200);
  const ids = list.body.conversations.map((c) => c.id);
  assert.ok(!ids.includes('c-linh'));
  assert.deepEqual(ids, ['c-bao', 'c-bao-cv']);
  for (const conversation of list.body.conversations) assert.equal(conversation.customer.id, 'u-bao');
});
