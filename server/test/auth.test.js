// Tiêu chí 5 (đăng nhập, JWT, vai trò), S1 (truy vấn ghép chuỗi), S2 (bí mật trong mã) — docs/api/01-auth.md.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';
import config from '../src/config.js';
import { pool } from '../src/db/pool.js';
import { api, resetDb, closeDb, DEMO_ACCOUNTS } from './helpers.js';

after(closeDb);

const SERVER_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 01-auth.md: các câu trả lời lỗi.
const WRONG_CREDENTIALS = {
  error: { code: 'UNAUTHENTICATED', message: 'Email hoặc mật khẩu không đúng.', fields: {} },
};
const NOT_SIGNED_IN = { error: { code: 'UNAUTHENTICATED', message: 'Vui lòng đăng nhập.', fields: {} } };

// FRONTEND.md mục 3 (vai trò) + id/tên hiển thị như các ví dụ trong docs/api/.
// customer2 và superadmin: hợp đồng không ghi id/tên → chỉ kiểm vai trò và dạng.
const EXPECTED_USERS = {
  linh: { id: 'u-linh', name: 'Linh', role: 'customer' },
  customer2: { role: 'customer' },
  thao: { id: 'u-thao', name: 'Thảo', role: 'admin' },
  mai: { id: 'u-mai', name: 'Mai', role: 'staff' },
  tuan: { id: 'u-tuan', name: 'Tuấn', role: 'staff' },
  staff3: { id: 'u-ha', name: 'Hà', role: 'staff' },
  superadmin: { role: 'superadmin' },
};

async function signIn(name, extra = {}) {
  return api().post('/api/auth/login').send({ ...DEMO_ACCOUNTS[name], ...extra });
}

function assertUser(actual, expected) {
  assert.deepEqual(Object.keys(actual).sort(), ['id', 'name', 'role']);
  assert.equal(actual.role, expected.role);
  if (expected.id) {
    assert.equal(actual.id, expected.id);
    assert.equal(actual.name, expected.name);
  } else {
    assert.match(actual.id, /^u-.+$/);
    assert.equal(typeof actual.name, 'string');
    assert.notEqual(actual.name.trim(), '');
  }
}

function base64url(value) {
  return Buffer.from(typeof value === 'string' ? value : JSON.stringify(value)).toString('base64url');
}

test('AUTH sign-in with the demo accounts', async () => {
  await resetDb();

  for (const [name, expected] of Object.entries(EXPECTED_USERS)) {
    const res = await signIn(name);
    assert.equal(res.status, 200, `${name}: ${JSON.stringify(res.body)}`);
    assert.deepEqual(Object.keys(res.body).sort(), ['token', 'user']);
    assert.equal(typeof res.body.token, 'string');
    assertUser(res.body.user, expected);

    // Chỉ trong test: đọc phần thân token để xem hạn; server phải dùng jwt.verify.
    const decoded = jwt.decode(res.body.token, { complete: true });
    assert.ok(decoded, `${name}: token không phải JWT`);
    assert.equal(decoded.header.alg, 'HS256');
    assert.equal(typeof decoded.payload.exp, 'number', `${name}: token thiếu exp`);
    assert.equal(typeof decoded.payload.iat, 'number', `${name}: token thiếu iat`);
    assert.ok(decoded.payload.exp > decoded.payload.iat);
    assert.ok(decoded.payload.exp - decoded.payload.iat <= 86400, `${name}: exp quá 24 giờ`);
    // Ký bằng JWT_SECRET của môi trường.
    assert.doesNotThrow(() => jwt.verify(res.body.token, config.jwt.secret, { algorithms: ['HS256'] }));
  }

  // Ví dụ "thiếu email" của 01-auth.md.
  const missing = await api().post('/api/auth/login').send({ password: 'linh-demo' });
  assert.equal(missing.status, 400);
  assert.deepEqual(missing.body, {
    error: { code: 'VALIDATION', message: 'Dữ liệu chưa hợp lệ.', fields: { email: 'Vui lòng nhập email.' } },
  });
});

test('AUTH wrong password and unknown e-mail answer the same', async () => {
  await resetDb();

  const ok = await signIn('linh');
  assert.equal(ok.status, 200);
  assert.equal(typeof ok.body.token, 'string');

  const wrongPassword = await api()
    .post('/api/auth/login')
    .send({ email: 'linh@gradstudio.test', password: 'sai-mat-khau' });
  const unknownEmail = await api()
    .post('/api/auth/login')
    .send({ email: 'khong-co-ai@gradstudio.test', password: 'sai-mat-khau' });

  assert.equal(wrongPassword.status, 401);
  assert.deepEqual(wrongPassword.body, WRONG_CREDENTIALS);
  assert.equal(unknownEmail.status, wrongPassword.status);
  assert.equal(unknownEmail.body.error?.code, wrongPassword.body.error.code);
  assert.equal(unknownEmail.body.error?.message, wrongPassword.body.error.message);
  assert.deepEqual(unknownEmail.body, wrongPassword.body);
});

test('AUTH protected endpoint refuses bad tokens', async () => {
  await resetDb();

  const login = await signIn('linh');
  assert.equal(login.status, 200);
  const token = login.body.token;

  const me = await api().get('/api/auth/me').set('Authorization', `Bearer ${token}`);
  assert.equal(me.status, 200);
  assert.deepEqual(me.body, { user: { id: 'u-linh', name: 'Linh', role: 'customer' } });

  // Dựng token giả từ đúng phần thân mà server đã phát.
  const { iat, exp, ...claims } = jwt.decode(token);
  const now = Math.floor(Date.now() / 1000);

  const wrongSecret = jwt.sign(claims, 'wrong-secret', { algorithm: 'HS256', expiresIn: '1h' });
  const algNone = `${base64url({ alg: 'none', typ: 'JWT' })}.${base64url({ ...claims, iat: now, exp: now + 3600 })}.`;
  const expired = jwt.sign({ ...claims, iat: now - 7200, exp: now - 3600 }, config.jwt.secret, { algorithm: 'HS256' });
  const [header, , signature] = token.split('.');
  const tampered = `${header}.${base64url({ ...claims, iat, exp, role: 'superadmin' })}.${signature}`;

  const noHeader = await api().get('/api/auth/me');
  assert.equal(noHeader.status, 401);
  assert.deepEqual(noHeader.body, NOT_SIGNED_IN);

  const cases = { wrongSecret, algNone, expired, tampered };
  for (const [label, bad] of Object.entries(cases)) {
    const res = await api().get('/api/auth/me').set('Authorization', `Bearer ${bad}`);
    assert.equal(res.status, 401, `${label}: ${res.status} ${JSON.stringify(res.body)}`);
    assert.equal(res.body.error?.code, 'UNAUTHENTICATED', label);
    assert.deepEqual(res.body.error.fields, {}, label);
    assert.equal(res.body.user, undefined, label);
  }
});

test('AUTH role comes from the token', async () => {
  await resetDb();

  const login = await signIn('linh', { role: 'superadmin' });
  assert.equal(login.status, 200);
  assert.deepEqual(login.body.user, { id: 'u-linh', name: 'Linh', role: 'customer' });

  const me = await api().get('/api/auth/me').set('Authorization', `Bearer ${login.body.token}`);
  assert.equal(me.status, 200);
  assert.equal(me.body.user.role, 'customer');
  assert.equal(me.body.user.id, 'u-linh');
});

test('AUTH passwords are stored hashed', async () => {
  await resetDb();

  // Mật khẩu băm vẫn đăng nhập được.
  const login = await signIn('linh');
  assert.equal(login.status, 200);

  const passwords = Object.values(DEMO_ACCOUNTS).map((account) => account.password);
  const emails = Object.values(DEMO_ACCOUNTS).map((account) => account.email);

  // Chỉ đọc.
  const { rows } = await pool.query('SELECT * FROM users');
  assert.ok(rows.length >= emails.length);
  for (const row of rows) {
    for (const [column, value] of Object.entries(row)) {
      if (value === null) continue;
      const text = String(value);
      for (const password of passwords) {
        assert.ok(!text.includes(password), `users.${column} của ${row.id} chứa mật khẩu dạng chữ`);
      }
    }
  }

  for (const email of emails) {
    const row = rows.find((r) => r.email === email);
    assert.ok(row, `không có dòng users cho ${email}`);
    assert.equal(typeof row.password_hash, 'string');
    assert.ok(row.password_hash.startsWith('$2'), `${email}: password_hash không phải bcrypt`);
  }
});

test('S1 sign-in is not injectable', async () => {
  await resetDb();

  const attempts = [
    { email: "' OR '1'='1", password: 'linh-demo' },
    { email: "'; DROP TABLE users; --", password: 'linh-demo' },
    { email: { $ne: null }, password: 'linh-demo' },
    { email: 'linh@gradstudio.test', password: "' OR '1'='1" },
  ];
  for (const body of attempts) {
    const res = await api().post('/api/auth/login').send(body);
    const label = JSON.stringify(body);
    assert.ok([400, 401].includes(res.status), `${label}: ${res.status} ${JSON.stringify(res.body)}`);
    assert.equal(res.body.token, undefined, label);
    assert.equal(typeof res.body.error?.code, 'string', label);
  }

  // Bảng users còn nguyên.
  const login = await signIn('linh');
  assert.equal(login.status, 200);
  assert.equal(login.body.user.id, 'u-linh');
});

// Cổng trống do hệ điều hành cấp. (PORT=0 không dùng được: config.js đòi PORT là số nguyên dương.)
function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once('error', reject);
    probe.listen(0, () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

// Đạt = server còn sống tới lúc spawnSync kill khi hết giờ: killedByTest là cờ ETIMEDOUT Node đặt khi chính nó kill.
// Mã thoát sau kill tuỳ hệ điều hành: Windows tắt ngang → null; Linux gửi SIGTERM, src/index.js dừng gọn → 0.
function assertAliveUntilKilled(res) {
  const killedByTest = res.error?.code === 'ETIMEDOUT';
  assert.ok(killedByTest, `server đã tự thoát trước khi test kill (mã ${res.status}): ${res.output}`);
  assert.ok(res.status === null || res.status === 0, `mã thoát sau khi test kill: ${res.status}: ${res.output}`);
}

test('S2 the server stops without JWT_SECRET', async () => {
  const port = String(await freePort());

  function start(jwtSecret, timeout) {
    const env = { ...process.env, PORT: port };
    delete env.JWT_SECRET;
    if (jwtSecret !== undefined) env.JWT_SECRET = jwtSecret;
    const res = spawnSync(process.execPath, ['src/index.js'], { cwd: SERVER_DIR, env, encoding: 'utf8', timeout });
    return { ...res, output: `${res.stdout ?? ''}${res.stderr ?? ''}` };
  }

  // Thiếu JWT_SECRET → tự thoát (không phải bị kill vì quá giờ), mã khác 0, nêu tên biến.
  const missing = start(undefined, 10000);
  assert.equal(typeof missing.status, 'number', `không tự thoát: ${missing.output}`);
  assert.notEqual(missing.status, 0);
  assert.match(missing.output, /JWT_SECRET/);

  // JWT_SECRET ngắn hơn 32 ký tự → tự thoát, nhắc độ dài tối thiểu 32.
  const short = start('short', 10000);
  assert.equal(typeof short.status, 'number', `không tự thoát với JWT_SECRET ngắn: ${short.output}`);
  assert.notEqual(short.status, 0);
  assert.match(short.output, /JWT_SECRET/);
  assert.match(short.output, /32/);

  // JWT_SECRET 48 ký tự → server chạy, vẫn sống sau 2 giây (spawnSync kill khi hết giờ).
  const good = start('x'.repeat(48), 2000);
  assertAliveUntilKilled(good);
});

test('S2 the server stops without VNPay secrets', async () => {
  const port = String(await freePort());

  // Env copy từ process.env, bỏ biến `without`; tiến trình chưa thoát sau 2 giây thì spawnSync kill.
  function startWithout(without) {
    const env = { ...process.env, PORT: port };
    if (without) delete env[without];
    const res = spawnSync(process.execPath, ['src/index.js'], { cwd: SERVER_DIR, env, encoding: 'utf8', timeout: 2000 });
    return { ...res, output: `${res.stdout ?? ''}${res.stderr ?? ''}` };
  }

  for (const name of ['VNP_HASH_SECRET', 'VNP_TMN_CODE']) {
    const res = startWithout(name);
    assert.equal(typeof res.status, 'number', `không tự thoát khi thiếu ${name}: ${res.output}`);
    assert.notEqual(res.status, 0, `thiếu ${name} mà thoát mã 0`);
    assert.match(res.output, new RegExp(name));
  }

  // Đủ biến VNPay → server chạy, vẫn sống sau 2 giây.
  const good = startWithout(null);
  assertAliveUntilKilled(good);
});
