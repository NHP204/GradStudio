// GET /api/catalogue — docs/api/02-catalogue.md; giá "từ" theo PO A4 (docs/pa4/po-decisions.md).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { api, resetDb, closeDb } from './helpers.js';

after(closeDb);

const CONTRACT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../docs/api/02-catalogue.md');

// Câu trả lời của ví dụ "xem catalogue không cần đăng nhập", đọc thẳng từ hợp đồng.
function contractExample() {
  const text = fs.readFileSync(CONTRACT, 'utf8');
  const start = text.indexOf('### Ví dụ: xem catalogue không cần đăng nhập');
  assert.ok(start >= 0, 'không thấy ví dụ trong 02-catalogue.md');
  const answer = /```http\r?\nHTTP\/1\.1 200 OK\r?\nContent-Type: application\/json\r?\n\r?\n([\s\S]*?)\r?\n```/.exec(text.slice(start));
  assert.ok(answer, 'không thấy khối answer của ví dụ');
  return JSON.parse(answer[1]);
}

// Mỗi object trong câu trả lời có đúng các trường như object tương ứng của ví dụ, đệ quy.
function assertSameShape(actual, expected, where) {
  if (Array.isArray(expected)) {
    assert.ok(Array.isArray(actual), `${where}: phải là mảng`);
    actual.forEach((item, i) => assertSameShape(item, expected[0], `${where}[${i}]`));
    return;
  }
  if (expected !== null && typeof expected === 'object') {
    assert.ok(actual !== null && typeof actual === 'object' && !Array.isArray(actual), `${where}: phải là object`);
    assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort(), `${where}: các trường`);
    for (const key of Object.keys(expected)) assertSameShape(actual[key], expected[key], `${where}.${key}`);
    return;
  }
  // minutesBefore: integer hoặc null.
  if (expected === null || actual === null) return;
  assert.equal(typeof actual, typeof expected, `${where}: kiểu`);
}

async function getCatalogue(token) {
  const req = api().get('/api/catalogue');
  if (token) req.set('Authorization', `Bearer ${token}`);
  const res = await req;
  assert.equal(res.status, 200, `${res.status} ${JSON.stringify(res.body)}`);
  assert.match(res.headers['content-type'], /application\/json/);
  return res.body;
}

test('CAT catalogue is public', async () => {
  await resetDb();
  const expected = contractExample();

  // Không token.
  const body = await getCatalogue();
  assertSameShape(body, expected, 'catalogue');
  assert.deepEqual(body, expected);

  // Có gửi token (kể cả token hỏng) thì token được bỏ qua.
  const withToken = await getCatalogue('khong-phai-jwt');
  assert.deepEqual(withToken, expected);
});

test('CAT prices', async () => {
  await resetDb();
  const { services, extras } = await getCatalogue();

  assert.ok(services.length > 0);
  for (const service of services) {
    assert.ok(service.packages.length >= 1, `${service.id}: không có gói nào`);
    for (const pkg of service.packages) {
      assert.ok(Number.isInteger(pkg.price) && pkg.price > 0, `${pkg.id}: giá phải là số nguyên dương`);
    }

    // A4: giá "từ" là giá thấp nhất — so được khi gói tính cùng đơn vị với dịch vụ.
    const sameUnit = service.packages.filter((pkg) => pkg.priceUnit === service.priceUnit);
    if (sameUnit.length > 0) {
      const lowest = Math.min(...sameUnit.map((pkg) => pkg.price));
      assert.equal(service.fromPrice, lowest, `${service.id}: fromPrice phải bằng giá gói thấp nhất`);
    }
  }

  // Kỷ yếu: giá "từ" theo người, gói trọn gói — đúng giá trị ví dụ của 02-catalogue.md.
  const kyYeu = services.find((s) => s.id === 'svc-ky-yeu');
  assert.ok(kyYeu, 'không có dịch vụ svc-ky-yeu');
  assert.equal(kyYeu.fromPrice, 350000);
  assert.equal(kyYeu.priceUnit, 'người');
  const kyYeuLop = kyYeu.packages.find((p) => p.id === 'pkg-ky-yeu-lop');
  assert.ok(kyYeuLop, 'không có gói pkg-ky-yeu-lop');
  assert.equal(kyYeuLop.price, 12250000);
  assert.equal(kyYeuLop.priceUnit, 'gói');

  // Gói của brief (GS-1024): Tốt nghiệp Premium, 2 giờ, 30 ảnh chỉnh, 1.800.000đ.
  const premium = services.flatMap((s) => s.packages).find((p) => p.name === 'Gói Tốt nghiệp Premium');
  assert.ok(premium, 'không có Gói Tốt nghiệp Premium');
  assert.equal(premium.id, 'pkg-tn-premium');
  assert.equal(premium.durationMinutes, 120);
  assert.equal(premium.editedPhotos, 30);
  assert.equal(premium.price, 1800000);
  assert.equal(premium.priceUnit, 'gói');

  // PO #6: dịch vụ thêm không có giá.
  assert.ok(extras.length > 0);
  for (const extra of extras) {
    for (const key of ['price', 'fromPrice', 'amount']) {
      assert.equal(Object.hasOwn(extra, key), false, `extra ${extra.id} có trường ${key}`);
    }
  }
});
