// Việc được giao cho nhân viên — docs/api/09-jobs.md; PO PA#3 số 2; PO PA#4 C8, C11; rubric S4.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, resetDb, closeDb, login } from './helpers.js';

after(closeDb);

// --- Giá trị của các ví dụ trong 09-jobs.md ------------------------------------------------------

const BAO = { id: 'u-bao', name: 'Hồ Gia Bảo' };

const J_1023_MAKEUP = {
  id: 'j-1023-makeup', bookingCode: 'GS-1023', kind: 'Makeup', date: '2026-10-24', start: '08:00', end: '12:00', place: 'Phòng makeup',
  customer: BAO, note: 'Makeup cho lớp 12A3 (35 học sinh).', status: 'Chưa bắt đầu',
};
const J_1023_SHOOT = {
  id: 'j-1023-shoot', bookingCode: 'GS-1023', kind: 'Chụp ảnh', date: '2026-10-24', start: '10:00', end: '12:00', place: 'Phòng A',
  customer: BAO, note: 'Chụp kỷ yếu lớp 12A3 — Gói Kỷ yếu lớp · 35 học sinh.', status: 'Hoàn thành',
};
const J_1023_EDIT = {
  id: 'j-1023-edit', bookingCode: 'GS-1023', kind: 'Chỉnh ảnh', date: null, start: null, end: null, place: null,
  customer: BAO, note: 'Chỉnh 30 ảnh khách chọn, sau khi khách chọn ảnh.', status: 'Chưa bắt đầu',
};

const BAD_STATUS = {
  error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: { status: 'Chọn Chưa bắt đầu, Đang làm hoặc Hoàn thành.' } },
};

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

async function jobsOf(staff) {
  const res = await staff.get('/api/jobs');
  expectStatus(res, 200);
  return res.body.jobs;
}

const setStatus = (staff, id, status) => staff.patch(`/api/jobs/${id}`, { status });

// --- Test ---------------------------------------------------------------------------------------

test('JOB staff see their own jobs', async () => {
  await resetDb();
  const mai = as(await login('mai'));
  const tuan = as(await login('tuan'));
  const ha = as(await login('staff3'));

  assert.deepEqual(await jobsOf(mai), [J_1023_MAKEUP]);
  assert.deepEqual(await jobsOf(tuan), [J_1023_SHOOT, J_1023_EDIT]);

  // Mỗi việc có lịch (trừ Chỉnh ảnh), nơi làm và khách; Hà chỉ thấy việc của mình (GS-1020).
  const haJobs = await jobsOf(ha);
  assert.deepEqual(haJobs.map((j) => j.id), ['j-1020-shoot', 'j-1020-edit']);
  for (const job of [...haJobs, J_1023_MAKEUP, J_1023_SHOOT]) {
    if (job.kind === 'Chỉnh ảnh') continue;
    assert.match(job.date, /^\d{4}-\d{2}-\d{2}$/, job.id);
    assert.match(job.start, /^\d{2}:\d{2}$/, job.id);
    assert.match(job.end, /^\d{2}:\d{2}$/, job.id);
    assert.equal(typeof job.place, 'string', job.id);
  }
  for (const job of haJobs) assert.deepEqual(job.customer, BAO, job.id);
});

test('JOB status changes in any order', async () => {
  await resetDb();
  const tuan = as(await login('tuan'));
  const thao = as(await login('thao'));

  // Hoàn thành → Chưa bắt đầu → Đang làm → Hoàn thành (C8): khách chưa trả 70% nên chưa khoá.
  const back = await setStatus(tuan, 'j-1023-shoot', 'Chưa bắt đầu');
  expectStatus(back, 200);
  assert.deepEqual(back.body, { job: { ...J_1023_SHOOT, status: 'Chưa bắt đầu' }, booking: { code: 'GS-1023', status: 'Đã đặt lịch' } });

  const working = await setStatus(tuan, 'j-1023-shoot', 'Đang làm');
  expectStatus(working, 200);
  assert.deepEqual(working.body, { job: { ...J_1023_SHOOT, status: 'Đang làm' }, booking: { code: 'GS-1023', status: 'Đã đặt lịch' } });

  const done = await setStatus(tuan, 'j-1023-shoot', 'Hoàn thành');
  expectStatus(done, 200);
  assert.deepEqual(done.body, { job: J_1023_SHOOT, booking: { code: 'GS-1023', status: 'Đã đặt lịch' } });

  // Trạng thái việc không đổi trạng thái booking (PO #2).
  const booking = await thao.get('/api/bookings/GS-1023');
  expectStatus(booking, 200);
  assert.equal(booking.body.booking.status, 'Đã đặt lịch');

  // Trạng thái lạ, thiếu hoặc sai kiểu → 400 fields.status; việc không đổi.
  const odd = await setStatus(tuan, 'j-1023-shoot', 'Xong');
  expectStatus(odd, 400);
  assert.deepEqual(odd.body, BAD_STATUS);
  for (const body of [{}, { status: 3 }]) {
    const res = await tuan.patch('/api/jobs/j-1023-shoot', body);
    expectStatus(res, 400);
    assert.deepEqual(Object.keys(res.body.error.fields), ['status']);
  }
  assert.deepEqual((await jobsOf(tuan)).find((j) => j.id === 'j-1023-shoot'), J_1023_SHOOT);
});

test('JOB locks', async () => {
  await resetDb();
  const tuan = as(await login('tuan'));
  const ha = as(await login('staff3'));

  // GS-1020 đã trả 70%: việc Chụp ảnh khoá (C8). GS-1020 không có makeup (dữ liệu ban đầu), nên không có việc Makeup để thử.
  const shoot = await setStatus(ha, 'j-1020-shoot', 'Đang làm');
  expectStatus(shoot, 409);
  assert.deepEqual(shoot.body, {
    error: { code: 'CONFLICT', message: 'Khách đã thanh toán phần còn lại 70%, việc Chụp ảnh của GS-1020 đã khoá.', fields: {} },
  });

  // GS-1023 chưa lưu ảnh chọn, chưa trả 70%: việc Chỉnh ảnh chưa sang Đang làm được (C11).
  const edit = await setStatus(tuan, 'j-1023-edit', 'Đang làm');
  expectStatus(edit, 409);
  assert.deepEqual(edit.body, {
    error: { code: 'CONFLICT', message: 'Chưa chỉnh ảnh được: khách chưa lưu ảnh chọn và chưa thanh toán phần còn lại 70%.', fields: {} },
  });
  // Về Chưa bắt đầu thì được bất cứ lúc nào chưa có link.
  const reset = await setStatus(tuan, 'j-1023-edit', 'Chưa bắt đầu');
  expectStatus(reset, 200);
  assert.equal(reset.body.job.status, 'Chưa bắt đầu');

  // GS-1020 đã lưu ảnh chọn và đã trả 70%, chưa có link: việc Chỉnh ảnh của Hà đổi được.
  const editing = await setStatus(ha, 'j-1020-edit', 'Đang làm');
  expectStatus(editing, 200);
  assert.equal(editing.body.job.status, 'Đang làm');
  assert.deepEqual(editing.body.booking, { code: 'GS-1020', status: 'Đã đặt lịch' });
  expectStatus(await setStatus(ha, 'j-1020-edit', 'Hoàn thành'), 200);

  // Việc vừa bị từ chối không đổi.
  const haJobs = await jobsOf(ha);
  assert.equal(haJobs.find((j) => j.id === 'j-1020-shoot').status, 'Hoàn thành');
  assert.deepEqual((await jobsOf(tuan)).find((j) => j.id === 'j-1023-edit'), J_1023_EDIT);

  // Chưa thử: việc Chỉnh ảnh khoá sau khi Admin gắn link ảnh hoàn thiện (C8) — PUT /api/bookings/:code/final-link
  // (10-photos.md) chưa có trên server; thêm vào test của cặp ảnh.
});

test('JOB cancelled booking', async () => {
  await resetDb();
  const thao = as(await login('thao'));
  const mai = as(await login('mai'));
  const tuan = as(await login('tuan'));

  // GS-1022 (Chờ cọc 30%) chưa có việc nào: hủy không làm xuất hiện việc.
  expectStatus(await thao.post('/api/bookings/GS-1022/cancel'), 200);
  assert.ok(!(await jobsOf(mai)).some((j) => j.bookingCode === 'GS-1022'));

  // GS-1023 (Đã đặt lịch, có ba việc): hủy → việc vẫn hiện, ghi chú "Booking đã hủy — …", trạng thái giữ nguyên (C8).
  expectStatus(await thao.post('/api/bookings/GS-1023/cancel'), 200);
  const cancelled = (note) => `Booking đã hủy — ${note}`;
  assert.deepEqual(await jobsOf(mai), [{ ...J_1023_MAKEUP, note: cancelled(J_1023_MAKEUP.note) }]);
  assert.deepEqual(await jobsOf(tuan), [
    { ...J_1023_SHOOT, note: cancelled(J_1023_SHOOT.note) },
    { ...J_1023_EDIT, note: cancelled(J_1023_EDIT.note) },
  ]);

  // Cập nhật việc của booking đã hủy → 409, không đổi.
  for (const [staff, id] of [[mai, 'j-1023-makeup'], [tuan, 'j-1023-shoot'], [tuan, 'j-1023-edit']]) {
    const res = await setStatus(staff, id, 'Đang làm');
    expectStatus(res, 409);
    assert.deepEqual(res.body, { error: { code: 'CONFLICT', message: 'Booking GS-1023 đã hủy, không cập nhật việc được.', fields: {} } });
  }
  assert.equal((await jobsOf(mai))[0].status, 'Chưa bắt đầu');
});

test('S4 jobs belong to their staff', async () => {
  await resetDb();
  const tuan = as(await login('tuan'));
  const ha = as(await login('staff3'));
  const linh = as(await login('linh'));
  const thao = as(await login('thao'));

  // Hà (staff3) không được giao GS-1023: không thấy, không cập nhật được (hợp đồng: 403).
  assert.ok(!(await jobsOf(ha)).some((j) => j.bookingCode === 'GS-1023'));
  const foreign = await setStatus(ha, 'j-1023-shoot', 'Chưa bắt đầu');
  expectStatus(foreign, 403);
  assert.deepEqual(foreign.body, { error: { code: 'FORBIDDEN', message: 'Đây không phải việc được giao cho bạn.', fields: {} } });
  const others = await setStatus(tuan, 'j-1023-makeup', 'Đang làm');
  expectStatus(others, 403);
  assert.equal(others.body.error.code, 'FORBIDDEN');
  assert.deepEqual(await jobsOf(tuan), [J_1023_SHOOT, J_1023_EDIT]);

  // Việc không có → 404.
  const missing = await setStatus(tuan, 'j-9999-shoot', 'Đang làm');
  expectStatus(missing, 404);
  assert.equal(missing.body.error.code, 'NOT_FOUND');

  // Khách và Admin không có việc được giao.
  const customer = await linh.get('/api/jobs');
  expectStatus(customer, 403);
  assert.deepEqual(customer.body, { error: { code: 'FORBIDDEN', message: 'Chỉ nhân viên xem được việc được giao.', fields: {} } });
  expectStatus(await thao.get('/api/jobs'), 403);
  expectStatus(await linh.patch('/api/jobs/j-1023-shoot', { status: 'Đang làm' }), 403);

  // Không token → 401.
  expectStatus(await api().get('/api/jobs'), 401);
  expectStatus(await api().patch('/api/jobs/j-1023-shoot').send({ status: 'Đang làm' }), 401);
  assert.deepEqual(await jobsOf(tuan), [J_1023_SHOOT, J_1023_EDIT]);
});
