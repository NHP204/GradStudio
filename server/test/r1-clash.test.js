// R1 — kiểm tra trùng theo người và phòng (docs/api/04-schedule.md; PO PA#4 C4; rubric R1, S1).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, resetDb, closeDb, login } from './helpers.js';

after(closeDb);

// --- Giá trị của các ví dụ trong 04-schedule.md -------------------------------------------------

const MAI = { id: 'u-mai', name: 'Mai' };
const TUAN = { id: 'u-tuan', name: 'Tuấn' };
const ROOM_B = { id: 'room-b', name: 'Phòng B' };

/** Body slot của các ví dụ: 24/10/2026, Gói Tốt nghiệp Premium, makeup, Mai + Tuấn, Phòng B. */
const slot = (shootStart) => ({
  date: '2026-10-24', shootStart, packageId: 'pkg-tn-premium', extras: ['makeup'], staffIds: ['u-mai', 'u-tuan'], roomId: 'room-b',
});

/** suggestion với Mai (makeup 60 phút trước) và Tuấn ở Phòng B, chụp 120 phút. */
const suggestion = (makeupStart, shootStart, shootEnd) => ({
  shootStart,
  makeup: { start: makeupStart, end: shootStart, staff: MAI },
  shoot: { start: shootStart, end: shootEnd, staff: TUAN, room: ROOM_B },
});

const FREE = { clash: false, reasons: [], suggestions: [] };

const CLASH_AT_0900 = {
  clash: true,
  reasons: [
    'Mai bận 08:00–12:00 (GS-1023) — trùng khung makeup 08:00–09:00.',
    'Tuấn bận 10:00–12:00 (GS-1023) — trùng khung chụp 09:00–11:00.',
  ],
  suggestions: [
    suggestion('12:00', '13:00', '15:00'),
    suggestion('13:00', '14:00', '16:00'),
    suggestion('14:00', '15:00', '17:00'),
  ],
};

const OUTSIDE_HOURS_AT_1900 = {
  clash: true,
  reasons: ['Thứ Bảy studio mở 07:30–20:00 — khung chụp 19:00–21:00 nằm ngoài giờ mở cửa.'],
  suggestions: [
    suggestion('17:00', '18:00', '20:00'),
    suggestion('16:00', '17:00', '19:00'),
    suggestion('15:00', '16:00', '18:00'),
  ],
};

const SCHEDULE_2026_10_24 = {
  date: '2026-10-24',
  openingHours: { open: '07:30', close: '20:00' },
  staff: [
    { id: 'u-mai', name: 'Mai', skill: 'makeup', skillName: 'Makeup', busy: [
      { start: '08:00', end: '12:00', label: 'Makeup Kỷ yếu 12A3 · GS-1023', bookingId: 'GS-1023' },
    ] },
    { id: 'u-tuan', name: 'Tuấn', skill: 'photographer', skillName: 'Thợ chụp', busy: [
      { start: '10:00', end: '12:00', label: 'Chụp Kỷ yếu 12A3 · GS-1023', bookingId: 'GS-1023' },
    ] },
    { id: 'u-ha', name: 'Hà', skill: 'photographer', skillName: 'Thợ chụp', busy: [
      { start: '09:00', end: '11:00', label: 'Gia đình · Nguyễn', bookingId: null },
    ] },
  ],
  rooms: [
    { id: 'room-a', name: 'Phòng A', busy: [
      { start: '10:00', end: '12:00', label: 'GS-1023', bookingId: 'GS-1023' },
      { start: '15:00', end: '17:00', label: 'Cặp đôi', bookingId: null },
    ] },
    { id: 'room-b', name: 'Phòng B', busy: [] },
  ],
};

// --- Trợ giúp trong file ------------------------------------------------------------------------

async function check(token, body) {
  const res = await api().post('/api/schedule/check').set('Authorization', `Bearer ${token}`).send(body);
  assert.equal(res.status, 200, `${JSON.stringify(body)}: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body;
}

function expectDateError(res, label) {
  assert.equal(res.status, 400, `${label}: ${res.status} ${JSON.stringify(res.body)}`);
  assert.equal(res.body.error?.code, 'VALIDATION', label);
  assert.equal(typeof res.body.error.fields.date, 'string', `${label}: thiếu fields.date`);
}

// --- Test ---------------------------------------------------------------------------------------

test('R1 make-up with Mai at 09:00 clashes', async () => {
  await resetDb();
  const thao = await login('thao');

  const body = await check(thao, slot('09:00'));
  assert.equal(body.clash, true);
  assert.ok(body.reasons.some((r) => r.includes('Mai') && r.includes('08:00–12:00')), JSON.stringify(body.reasons));
  assert.ok(body.suggestions.length >= 1, 'không có giờ trống thay thế');
  assert.deepEqual(body, CLASH_AT_0900);

  // Mỗi giờ đề nghị kiểm lại phải trống.
  for (const s of body.suggestions) {
    assert.deepEqual(await check(thao, slot(s.shootStart)), FREE, `giờ đề nghị ${s.shootStart} không trống`);
  }
});

test('R1 make-up 13:00 and shoot 14:00 are free', async () => {
  await resetDb();
  const thao = await login('thao');

  // Chụp 14:00: makeup 13:00–14:00 với Mai, chụp 14:00–16:00 với Tuấn ở Phòng B.
  assert.deepEqual(await check(thao, slot('14:00')), FREE);
});

test('R1 only booked bookings block', async () => {
  await resetDb();
  const thao = await login('thao');

  // GS-1023 (Đã đặt lịch) chặn Mai 08:00–12:00 ngày 24/10: makeup 11:00–12:00 trùng, chụp 12:00 với Tuấn thì không.
  // Ca 12:00 không có ví dụ trong 04-schedule.md: giá trị suy từ quy tắc (lý do nêu người, khung bận, booking;
  // gợi ý bước 60 phút, gần shootStart nhất trước, cùng người/phòng, không trùng, trong giờ mở cửa), không chép từ ví dụ.
  const blocked = await check(thao, slot('12:00'));
  assert.equal(blocked.clash, true);
  assert.ok(
    blocked.reasons.some((r) => r.includes('Mai') && r.includes('08:00–12:00') && r.includes('GS-1023')),
    JSON.stringify(blocked.reasons),
  );
  assert.deepEqual(blocked.suggestions, [
    suggestion('12:00', '13:00', '15:00'),
    suggestion('13:00', '14:00', '16:00'),
    suggestion('14:00', '15:00', '17:00'),
  ]);

  // GS-1022 (Chờ cọc 30%, 06-bookings.md): 25/10, makeup Mai 09:00–10:00, chụp Hà 10:00–12:00 ở Phòng A.
  // Đúng khung đó với đúng người và phòng → không trùng: booking chưa cọc không giữ chỗ.
  const sameAsGs1022 = {
    date: '2026-10-25', shootStart: '10:00', packageId: 'pkg-tn-premium', extras: ['makeup'],
    staffIds: ['u-mai', 'u-ha'], roomId: 'room-a',
  };
  assert.deepEqual(await check(thao, sameAsGs1022), FREE);
});

test('R1 half-open slots', async () => {
  await resetDb();
  const thao = await login('thao');

  // Mai hết bận 12:00 (GS-1023); makeup bắt đầu 12:00 (chụp 13:00) chạm khung bận, không trùng (C4).
  assert.deepEqual(await check(thao, slot('13:00')), FREE);
});

test('R1 opening hours', async () => {
  await resetDb();
  const thao = await login('thao');

  // Thứ Bảy 24/10 mở 07:30–20:00: chụp 19:00–21:00 ra ngoài giờ mở cửa.
  const body = await check(thao, slot('19:00'));
  assert.equal(body.clash, true);
  assert.ok(body.reasons[0].includes('Thứ Bảy studio mở 07:30–20:00'), JSON.stringify(body.reasons));
  assert.deepEqual(body, OUTSIDE_HOURS_AT_1900);
});

test('R1 schedule of the day', async () => {
  await resetDb();
  const thao = await login('thao');
  const linh = await login('linh');
  const asThao = (date) => api().get('/api/schedule').query(date === undefined ? {} : { date }).set('Authorization', `Bearer ${thao}`);

  const day = await asThao('2026-10-24');
  assert.equal(day.status, 200, JSON.stringify(day.body));
  const mai = day.body.staff.find((s) => s.id === 'u-mai');
  assert.ok(mai, 'không có Mai trong lịch');
  assert.deepEqual(mai.busy, [{ start: '08:00', end: '12:00', label: 'Makeup Kỷ yếu 12A3 · GS-1023', bookingId: 'GS-1023' }]);
  assert.deepEqual(day.body, SCHEDULE_2026_10_24);

  // date thiếu, sai dạng, không có thật, có chuỗi SQL → 400 fields.date, không bao giờ 500 (S1).
  expectDateError(await asThao(undefined), 'thiếu date');
  expectDateError(await asThao('24/10/2026'), 'sai dạng');
  expectDateError(await asThao('2026-02-30'), 'ngày không có thật');
  expectDateError(await asThao("2026-10-24' OR '1'='1"), 'chuỗi SQL');
  expectDateError(await asThao("2026-10-24'; DROP TABLE bookings; --"), 'chuỗi SQL');

  // Body slot có chuỗi SQL → 400 trên đúng trường, không 500 (S1).
  const injected = await api().post('/api/schedule/check').set('Authorization', `Bearer ${thao}`)
    .send({ ...slot('14:00'), date: "2026-10-24' OR '1'='1", roomId: "room-b' OR '1'='1" });
  assert.equal(injected.status, 400, JSON.stringify(injected.body));
  assert.equal(injected.body.error.code, 'VALIDATION');
  assert.equal(typeof injected.body.error.fields.date, 'string');
  assert.equal(typeof injected.body.error.fields.roomId, 'string');

  // Bảng vẫn nguyên: lịch ngày đó không đổi.
  const again = await asThao('2026-10-24');
  assert.equal(again.status, 200);
  assert.deepEqual(again.body, SCHEDULE_2026_10_24);

  // Khách không xem lịch, không kiểm tra lịch.
  const linhSchedule = await api().get('/api/schedule').query({ date: '2026-10-24' }).set('Authorization', `Bearer ${linh}`);
  assert.equal(linhSchedule.status, 403);
  assert.equal(linhSchedule.body.error.code, 'FORBIDDEN');
  const linhCheck = await api().post('/api/schedule/check').set('Authorization', `Bearer ${linh}`).send(slot('14:00'));
  assert.equal(linhCheck.status, 403);
  assert.deepEqual(linhCheck.body, { error: { code: 'FORBIDDEN', message: 'Chỉ Admin được kiểm tra lịch.', fields: {} } });
});
