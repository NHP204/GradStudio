import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, resetDb, closeDb } from './helpers.js';

before(resetDb);
after(closeDb);

test('GET /api/health trả 200 khi kết nối được CSDL', async () => {
  const res = await api().get('/api/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { status: 'ok' });
});

test('đường lạ dưới /api trả 404 đúng dạng lỗi chung', async () => {
  const res = await api().get('/api/khong-co');
  assert.equal(res.status, 404);
  assert.equal(res.body.error.code, 'NOT_FOUND');
  assert.equal(typeof res.body.error.message, 'string');
  assert.deepEqual(res.body.error.fields, {});
});

test('JSON hỏng trả 400 VALIDATION, không phải 500', async () => {
  const res = await api().post('/api/auth/login').set('Content-Type', 'application/json').send('{"email": ');
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, { error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: {} } });
  assert.equal(JSON.stringify(res.body).includes('stack'), false);
});
