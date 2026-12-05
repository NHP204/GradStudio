// Khung test dùng chung. Chạy với node --env-file=.env --test: CSDL là DATABASE_URL của .env.
import crypto from 'node:crypto';
import request from 'supertest';
import config from '../src/config.js';
import { createApp } from '../src/app.js';
import { closePool } from '../src/db/pool.js';
import { seed } from '../scripts/seed.js';

export const app = createApp();

/** supertest gắn với app (không mở cổng mạng). */
export function api() {
  return request(app);
}

/** Đặt CSDL và UPLOAD_DIR về dữ liệu ban đầu — chính hàm của npm run seed. */
export async function resetDb() {
  await seed();
}

/** Đóng pool CSDL — gọi trong after() của mỗi file test để tiến trình test kết thúc. */
export async function closeDb() {
  await closePool();
}

// FRONTEND.md mục 3 — tên dùng trong {{token:<name>}} của hợp đồng.
export const DEMO_ACCOUNTS = Object.freeze({
  linh: { email: 'linh@gradstudio.test', password: 'linh-demo' },
  customer2: { email: 'bao@gradstudio.test', password: 'bao-demo' },
  thao: { email: 'thao@gradstudio.test', password: 'thao-demo' },
  mai: { email: 'mai@gradstudio.test', password: 'mai-demo' },
  tuan: { email: 'tuan@gradstudio.test', password: 'tuan-demo' },
  staff3: { email: 'ha@gradstudio.test', password: 'ha-demo' },
  superadmin: { email: 'superadmin@gradstudio.test', password: 'superadmin-demo' },
});

/**
 * Đăng nhập bằng tài khoản demo qua POST /api/auth/login, trả token.
 * @param {keyof typeof DEMO_ACCOUNTS} name
 */
export async function login(name) {
  const account = DEMO_ACCOUNTS[name];
  if (!account) throw new Error(`Không có tài khoản demo "${name}".`);
  const res = await api().post('/api/auth/login').send(account);
  if (res.status !== 200 || typeof res.body?.token !== 'string') {
    throw new Error(`Đăng nhập ${name} thất bại: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.token;
}

/**
 * Ký tham số VNPay như cổng thật: HMAC-SHA512 bằng VNP_HASH_SECRET của môi trường test, trên mọi tham số
 * trừ vnp_SecureHash / vnp_SecureHashType, sắp xếp theo tên, mã hoá URL như mã mẫu của VNPay
 * (encodeURIComponent, khoảng trắng thành "+"). Trả bản sao params có thêm vnp_SecureHash.
 * @param {Record<string, string>} params
 */
export function signVnp(params) {
  if (!config.vnpay.hashSecret) throw new Error('Thiếu VNP_HASH_SECRET trong môi trường test.');
  const encode = (value) => encodeURIComponent(String(value)).replace(/%20/g, '+');
  const signData = Object.keys(params)
    .filter((key) => key !== 'vnp_SecureHash' && key !== 'vnp_SecureHashType')
    .sort()
    .map((key) => `${encode(key)}=${encode(params[key])}`)
    .join('&');
  const vnp_SecureHash = crypto.createHmac('sha512', config.vnpay.hashSecret).update(Buffer.from(signData, 'utf8')).digest('hex');
  return { ...params, vnp_SecureHash };
}
