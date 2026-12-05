// R5 (chọn ảnh), R6 (các bước theo thứ tự), S5 (upload có giới hạn), S4 (ảnh riêng tư) — docs/api/10-photos.md,
// 07-payments.md (phần 70%); PO PA#4 A1, C8–C11; rubric R5, R6, S4, S5.
// Ảnh thử là Buffer dựng trong test: PNG 1×1 thật, JPEG có byte đầu FF D8 FF, file 5 MB + 1 byte.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import config from '../src/config.js';
import { api, resetDb, closeDb, login } from './helpers.js';

after(closeDb);

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HTML_AS_JPG = fs.readFileSync(path.join(REPO, 'docs/api/fixtures/photo.jpg'));
const MAX_BYTES = 5 * 1024 * 1024; // 10-photos.md: 5.242.880 byte

// PNG 1×1 thật (byte đầu 89 50 4E 47 0D 0A 1A 0A).
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);
// JPEG nhỏ: SOI + APP0 "JFIF" + EOI (byte đầu FF D8 FF).
const JPEG = Buffer.concat([
  Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]), Buffer.from('JFIF\0', 'latin1'),
  Buffer.from([0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00]), Buffer.from([0xff, 0xd9]),
]);
// 5 MB + 1 byte, byte đầu PNG (chỉ cỡ là sai).
const TOO_BIG = Buffer.concat([PNG.subarray(0, 8), Buffer.alloc(MAX_BYTES + 1 - 8)]);

// --- Giá trị của các ví dụ trong 10-photos.md ----------------------------------------------------

const NOT_AN_IMAGE = { error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: { file: 'Chỉ nhận ảnh JPEG hoặc PNG.' } } };
const TOO_LARGE = { error: { code: 'TOO_LARGE', message: 'File quá lớn.', fields: { file: 'Ảnh tối đa 5 MB.' } } };
const ids = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => `p-${String(from + i).padStart(2, '0')}`);

const GS_1020_FINAL = {
  code: 'GS-1020', status: 'Đã đặt lịch',
  customer: { id: 'u-bao', name: 'Hồ Gia Bảo' }, conversationId: 'c-bao-cv',
  package: { id: 'pkg-cv-co-ban', name: 'Gói Chân dung CV', durationMinutes: 60, editedPhotos: 5 },
  shootType: 'Chân dung CV', extras: [], date: '2026-10-17',
  makeup: null,
  shoot: { start: '09:00', end: '10:00', staff: { id: 'u-ha', name: 'Hà' }, room: { id: 'room-a', name: 'Phòng A' } },
  price: 690000, deposit: 207000, remainder: 483000, paid: 690000,
  payments: { deposit: { amount: 207000, status: 'Đã thanh toán' }, remainder: { amount: 483000, status: 'Đã thanh toán' } },
  finalLink: 'https://drive.example.com/gradstudio/GS-1020',
};

// --- Trợ giúp trong file ------------------------------------------------------------------------

function as(token) {
  const auth = (req) => req.set('Authorization', `Bearer ${token}`);
  return {
    get: (url) => auth(api().get(url)),
    post: (url, body) => auth(api().post(url)).send(body),
    put: (url, body) => auth(api().put(url)).send(body),
    patch: (url, body) => auth(api().patch(url)).send(body),
    /** Tải một file: filepath giữ nguyên tên client gửi (kể cả "../../index.js"). */
    upload: (code, buffer, filepath, contentType) => auth(api().post(`/api/bookings/${code}/photos`))
      .attach('file', buffer, { filepath, contentType }),
    /** Tải file ảnh, đọc thân trả lời dạng byte. */
    file: (url) => auth(api().get(url)).buffer(true).parse(binary),
  };
}

function binary(res, callback) {
  const chunks = [];
  res.on('data', (chunk) => chunks.push(chunk));
  res.on('end', () => callback(null, Buffer.concat(chunks)));
}

function expectStatus(res, status) {
  assert.equal(res.status, status, `${res.req?.method} ${res.req?.path}: ${res.status} ${JSON.stringify(res.body).slice(0, 300)}`);
}

const storedFiles = () => fs.readdirSync(config.uploadDir).sort();

// --- Test ---------------------------------------------------------------------------------------

test('S5 upload accepts real images only', async () => {
  await resetDb();
  const tuan = as(await login('tuan'));
  const before = storedFiles();

  const ok = await tuan.upload('GS-1023', PNG, 'anh-41.png', 'image/png');
  expectStatus(ok, 201);
  assert.deepEqual(ok.body, { photo: { id: 'p-41', url: '/api/bookings/GS-1023/photos/p-41/file', alt: 'Ảnh xem trước p-41' } });
  const afterOk = storedFiles();
  assert.equal(afterOk.length, before.length + 1);

  // 5 MB + 1 byte → 413 TOO_LARGE (10-photos.md).
  const big = await tuan.upload('GS-1023', TOO_BIG, 'anh-lon.png', 'image/png');
  expectStatus(big, 413);
  assert.deepEqual(big.body, TOO_LARGE);

  // HTML đặt tên photo.jpg, khai image/jpeg → 400 theo byte đầu.
  const html = await tuan.upload('GS-1023', HTML_AS_JPG, 'photo.jpg', 'image/jpeg');
  expectStatus(html, 400);
  assert.deepEqual(html.body, NOT_AN_IMAGE);

  // Hai lần bị từ chối không để lại file nào; ảnh kế tiếp vẫn là p-42.
  assert.deepEqual(storedFiles(), afterOk);
  const next = await tuan.upload('GS-1023', JPEG, 'anh-42.jpg', 'image/jpeg');
  expectStatus(next, 201);
  assert.equal(next.body.photo.id, 'p-42');
});

test('S5 the server names stored files', async () => {
  await resetDb();
  const tuan = as(await login('tuan'));
  const escapeTargets = [
    path.resolve(config.uploadDir, '..', 'index.js'),
    path.resolve(config.uploadDir, '..', '..', 'index.js'),
  ];
  const existedBefore = escapeTargets.map((p) => fs.existsSync(p) && fs.statSync(p).mtimeMs);
  const before = storedFiles();

  const res = await tuan.upload('GS-1023', JPEG, '../../index.js', 'image/jpeg');
  expectStatus(res, 201);
  assert.deepEqual(res.body, { photo: { id: 'p-41', url: '/api/bookings/GS-1023/photos/p-41/file', alt: 'Ảnh xem trước p-41' } });

  // Đúng một file mới, trong UPLOAD_DIR, tên do máy chủ tạo.
  const added = storedFiles().filter((name) => !before.includes(name));
  assert.equal(added.length, 1, JSON.stringify(added));
  const [name] = added;
  assert.ok(!name.includes('..') && !name.includes('/') && !name.includes('\\') && !name.includes('index.js'), name);
  assert.ok(fs.readFileSync(path.join(config.uploadDir, name)).equals(JPEG));

  // Không có index.js mới hay bị ghi đè ở thư mục cha.
  escapeTargets.forEach((target, i) => {
    const now = fs.existsSync(target) && fs.statSync(target).mtimeMs;
    assert.equal(now, existedBefore[i], `${target} bị tạo hoặc ghi đè`);
  });
});

test('S5 files are served as images', async () => {
  await resetDb();
  const tuan = as(await login('tuan'));
  const thao = as(await login('thao'));
  const bao = as(await login('customer2'));

  const jpeg = await tuan.upload('GS-1023', JPEG, 'anh.jpg', 'image/jpeg');
  expectStatus(jpeg, 201);
  const png = await tuan.upload('GS-1023', PNG, 'anh.png', 'image/png');
  expectStatus(png, 201);

  // Nhân viên được giao, Admin, khách chủ booking đều mở được; kiểu nội dung theo byte đầu, không bao giờ HTML.
  for (const who of [tuan, thao, bao]) {
    for (const [upload, type, bytes] of [[jpeg, 'image/jpeg', JPEG], [png, 'image/png', PNG]]) {
      const res = await who.file(upload.body.photo.url);
      expectStatus(res, 200);
      assert.equal(res.headers['content-type'].split(';')[0], type);
      assert.equal(res.headers['x-content-type-options'], 'nosniff');
      assert.ok(Buffer.from(res.body).equals(bytes), 'nội dung file khác file đã tải');
    }
  }

  // Ảnh của dữ liệu ban đầu là PNG.
  const seeded = await bao.file('/api/bookings/GS-1023/photos/p-01/file');
  expectStatus(seeded, 200);
  assert.equal(seeded.headers['content-type'].split(';')[0], 'image/png');
  assert.equal(seeded.headers['x-content-type-options'], 'nosniff');
});

test('S4 photo files are private', async () => {
  await resetDb();
  const bao = as(await login('customer2'));
  const linh = as(await login('linh'));
  const ha = as(await login('staff3'));
  const url = '/api/bookings/GS-1023/photos/p-01/file';

  // Chủ booking mở được.
  expectStatus(await bao.file(url), 200);

  const anonymous = await api().get(url);
  expectStatus(anonymous, 401);
  assert.deepEqual(anonymous.body, { error: { code: 'UNAUTHENTICATED', message: 'Vui lòng đăng nhập.', fields: {} } });

  const other = await linh.get(url);
  expectStatus(other, 403);
  assert.deepEqual(other.body, { error: { code: 'FORBIDDEN', message: 'Bạn không có quyền xem ảnh của booking này.', fields: {} } });

  const notAssigned = await ha.get(url);
  expectStatus(notAssigned, 403);
  assert.equal(notAssigned.body.error.code, 'FORBIDDEN');

  const wrongBooking = await bao.get('/api/bookings/GS-1023/photos/p-1020-01/file');
  expectStatus(wrongBooking, 404);
  assert.deepEqual(wrongBooking.body, {
    error: { code: 'NOT_FOUND', message: 'Không tìm thấy ảnh p-1020-01 trong booking GS-1023.', fields: {} },
  });

  // Bộ ảnh cũng riêng tư; Hà không được giao GS-1023 thì không tải ảnh lên được, không file nào được lưu.
  expectStatus(await linh.get('/api/bookings/GS-1023/photos'), 403);
  const before = storedFiles();
  const upload = await ha.upload('GS-1023', PNG, 'anh.png', 'image/png');
  expectStatus(upload, 403);
  assert.equal(upload.body.error.code, 'FORBIDDEN');
  assert.deepEqual(storedFiles(), before);
});

test('R5 photo choice', async () => {
  await resetDb();
  const bao = as(await login('customer2'));
  const linh = as(await login('linh'));
  const select = (who, photoIds) => who.put('/api/bookings/GS-1023/selection', { photoIds });

  const empty = await select(bao, []);
  expectStatus(empty, 400);
  assert.deepEqual(empty.body, { error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: { photoIds: 'Chọn ít nhất 1 ảnh.' } } });

  const tooMany = await select(bao, ids(1, 31));
  expectStatus(tooMany, 400);
  assert.deepEqual(tooMany.body, {
    error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: { photoIds: 'Chọn tối đa 30 ảnh (bạn đã chọn 31).' } },
  });

  const foreign = await select(bao, ['p-01', 'p-1020-01']);
  expectStatus(foreign, 400);
  assert.deepEqual(foreign.body, {
    error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: { photoIds: 'Ảnh p-1020-01 không thuộc booking GS-1023.' } },
  });

  const duplicate = await select(bao, ['p-01', 'p-01']);
  expectStatus(duplicate, 400);
  assert.deepEqual(Object.keys(duplicate.body.error.fields), ['photoIds']);

  // Khách khác không chọn ảnh của booking này.
  const other = await select(linh, ['p-01']);
  expectStatus(other, 403);
  assert.equal(other.body.error.code, 'FORBIDDEN');

  // Đúng 30 ảnh → 200; bộ ảnh hiện danh sách đã lưu.
  const thirty = await select(bao, ids(1, 30));
  expectStatus(thirty, 200);
  assert.deepEqual(thirty.body, { limit: 30, selected: ids(1, 30), locked: false });

  const gallery = await bao.get('/api/bookings/GS-1023/photos');
  expectStatus(gallery, 200);
  assert.equal(gallery.body.limit, 30);
  assert.deepEqual(gallery.body.selected, ids(1, 30));
  assert.equal(gallery.body.locked, false);
  assert.equal(gallery.body.photos.length, 40);
  assert.deepEqual(gallery.body.photos[0], {
    id: 'p-01', url: '/api/bookings/GS-1023/photos/p-01/file', alt: 'Ảnh xem trước số 01 của GS-1023 (hình minh hoạ)',
  });

  // Lưu lại thay hẳn danh sách cũ (PO #9).
  const replaced = await select(bao, ['p-40', 'p-02']);
  expectStatus(replaced, 200);
  assert.deepEqual(replaced.body, { limit: 30, selected: ['p-40', 'p-02'], locked: false });
});

test('R6 remaining 70% only after the shoot and the choice', async () => {
  await resetDb();
  const bao = as(await login('customer2'));
  const tuan = as(await login('tuan'));
  const payRemainder = () => bao.post('/api/bookings/GS-1023/payments', { kind: 'remainder' });

  // Việc chụp chưa Hoàn thành (A1) → 409.
  expectStatus(await tuan.patch('/api/jobs/j-1023-shoot', { status: 'Đang làm' }), 200);
  const shootNotDone = await payRemainder();
  expectStatus(shootNotDone, 409);
  assert.equal(shootNotDone.body.error.code, 'CONFLICT');

  // Chụp Hoàn thành nhưng chưa lưu ảnh chọn → 409.
  expectStatus(await tuan.patch('/api/jobs/j-1023-shoot', { status: 'Hoàn thành' }), 200);
  const noChoice = await payRemainder();
  expectStatus(noChoice, 409);
  assert.equal(noChoice.body.error.code, 'CONFLICT');

  // Đủ điều kiện → 201; các lần bị từ chối không tạo gì (PAY-1).
  expectStatus(await bao.put('/api/bookings/GS-1023/selection', { photoIds: ids(1, 30) }), 200);
  const ok = await payRemainder();
  expectStatus(ok, 201);
  const { expiresAt, ...payment } = ok.body.payment;
  assert.deepEqual(payment, { id: 'PAY-1', bookingCode: 'GS-1023', kind: 'remainder', amount: 8575000, status: 'Chờ thanh toán' });
  assert.equal(typeof ok.body.redirectUrl, 'string');
});

test('R6 final link and receive in order', async () => {
  await resetDb();
  const bao = as(await login('customer2'));
  const thao = as(await login('thao'));
  const ha = as(await login('staff3'));

  // GS-1020 đã trả 70%: danh sách ảnh đã khoá (C10).
  const relock = await bao.put('/api/bookings/GS-1020/selection', { photoIds: ['p-1020-04', 'p-1020-05', 'p-1020-06', 'p-1020-07', 'p-1020-08'] });
  expectStatus(relock, 409);
  assert.deepEqual(relock.body, { error: { code: 'CONFLICT', message: 'Bạn đã thanh toán phần còn lại, danh sách ảnh đã khoá.', fields: {} } });

  // GS-1023 chưa trả 70%, chỉnh ảnh chưa xong → chưa thêm link được (C11).
  const early = await thao.put('/api/bookings/GS-1023/final-link', { url: 'https://drive.example.com/gradstudio/GS-1023' });
  expectStatus(early, 409);
  assert.deepEqual(early.body, {
    error: { code: 'CONFLICT', message: 'Chưa thêm link được: khách chưa thanh toán phần còn lại 70% và việc Chỉnh ảnh chưa Hoàn thành.', fields: {} },
  });
  const receive1023 = await bao.post('/api/bookings/GS-1023/receive');
  expectStatus(receive1023, 409);
  assert.deepEqual(receive1023.body, {
    error: { code: 'CONFLICT', message: 'Chưa nhận ảnh được: chưa thanh toán phần còn lại 70% và studio chưa thêm link file hoàn thiện.', fields: {} },
  });

  // GS-1020 chưa có link → chưa Nhận ảnh được.
  const noLink = await bao.post('/api/bookings/GS-1020/receive');
  expectStatus(noLink, 409);
  assert.equal(noLink.body.error.code, 'CONFLICT');
  assert.ok(noLink.body.error.message.startsWith('Chưa nhận ảnh được'), noLink.body.error.message);

  // Link không https → 400; link https → 200.
  const ftp = await thao.put('/api/bookings/GS-1020/final-link', { url: 'ftp://abc' });
  expectStatus(ftp, 400);
  assert.deepEqual(ftp.body, { error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: { url: 'Link phải bắt đầu bằng https://' } } });
  const link = await thao.put('/api/bookings/GS-1020/final-link', { url: 'https://drive.example.com/gradstudio/GS-1020' });
  expectStatus(link, 200);
  assert.deepEqual(link.body, { booking: GS_1020_FINAL });

  // Có link thì việc Chỉnh ảnh khoá (C8).
  const editLocked = await ha.patch('/api/jobs/j-1020-edit', { status: 'Đang làm' });
  expectStatus(editLocked, 409);
  assert.deepEqual(editLocked.body, {
    error: { code: 'CONFLICT', message: 'Đã có link ảnh hoàn thiện, việc Chỉnh ảnh của GS-1020 đã khoá.', fields: {} },
  });

  // Nhận ảnh → GS-1020 Hoàn thành, c-bao-cv Hoàn thành (PO #4).
  const received = await bao.post('/api/bookings/GS-1020/receive');
  expectStatus(received, 200);
  assert.deepEqual(received.body, {
    booking: { ...GS_1020_FINAL, status: 'Hoàn thành' },
    conversation: { id: 'c-bao-cv', status: 'Hoàn thành', updatedAt: '2026-10-12T21:00:00+07:00' },
  });

  const again = await bao.post('/api/bookings/GS-1020/receive');
  expectStatus(again, 409);
  assert.deepEqual(again.body, { error: { code: 'CONFLICT', message: 'Booking GS-1020 đã Hoàn thành.', fields: {} } });

  // Hội thoại Hoàn thành không nhận thêm tin của khách (A5; phần để lại từ CONV completed conversation).
  const closed = await bao.post('/api/conversations/c-bao-cv/messages', { text: 'Em cảm ơn studio ạ.' });
  expectStatus(closed, 409);
  assert.deepEqual(closed.body, {
    error: { code: 'CONFLICT', message: 'Hội thoại đã hoàn thành — gửi tin mới sẽ mở hội thoại mới.', fields: {} },
  });
  // Gửi lại qua POST /api/messages: theo bảng định tuyến (A5, B2, C6) — Bảo không có hội thoại chưa có booking,
  // nên tin vào hội thoại chưa Hoàn thành mới nhất là c-bao (GS-1023), không vào c-bao-cv, không mở hội thoại mới.
  const resent = await bao.post('/api/messages', { text: 'Em cảm ơn studio ạ.' });
  expectStatus(resent, 201);
  assert.equal(resent.body.conversation.id, 'c-bao');
  assert.equal(resent.body.message.id, 'm-bao-6');
  const list = await bao.get('/api/conversations');
  expectStatus(list, 200);
  assert.deepEqual(list.body.conversations.map((c) => c.id).sort(), ['c-bao', 'c-bao-cv']);
  const cv = await thao.get('/api/conversations/c-bao-cv');
  expectStatus(cv, 200);
  assert.equal(cv.body.conversation.status, 'Hoàn thành');
  assert.equal(cv.body.conversation.messages.at(-1).id, 'm-bao-cv-4');
});
