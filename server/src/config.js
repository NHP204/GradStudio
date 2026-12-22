// Module DUY NHẤT đọc process.env. Mọi module khác lấy cấu hình từ đây.
// Thiếu bí mật hay giá trị sai → in thông báo và dừng tiến trình; không có giá trị mặc định cho bí mật.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const env = process.env;

const SERVER_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = path.join(SERVER_ROOT, 'src');

function stop(message) {
  console.error(`[config] ${message}`);
  process.exit(1);
}

function required(name) {
  const value = env[name];
  if (value === undefined || value.trim() === '') {
    stop(`Thiếu biến môi trường ${name}. Sao chép server/.env.example thành server/.env và điền ${name}.`);
  }
  return value;
}

// Biến không bí mật: có thể để trống thì dùng giá trị mặc định nêu trong .env.example.
function optional(name, fallback) {
  const value = env[name];
  return value === undefined || value.trim() === '' ? fallback : value;
}

// Biến bí mật hoặc giá trị riêng của môi trường: không có mặc định; trống → null.
function optionalSecret(name) {
  const value = env[name];
  return value === undefined || value === '' ? null : value;
}

function positiveInt(name, fallback) {
  const raw = optional(name, String(fallback));
  if (!/^\d+$/.test(raw) || Number(raw) <= 0) stop(`${name} phải là số nguyên dương (đang là "${raw}").`);
  return Number(raw);
}

// "2h", "30m", "86400", "1d" → số giây; tối đa 24 giờ.
function expiresInSeconds(raw) {
  const match = /^(\d+)\s*(s|m|h|d)?$/.exec(raw.trim());
  if (!match) stop(`JWT_EXPIRES_IN phải là số giây hoặc <số>s|m|h|d (đang là "${raw}").`);
  const unit = { s: 1, m: 60, h: 3600, d: 86400 }[match[2] ?? 's'];
  const seconds = Number(match[1]) * unit;
  if (seconds <= 0 || seconds > 24 * 3600) stop(`JWT_EXPIRES_IN phải từ 1 giây tới 24 giờ (đang là "${raw}").`);
  return seconds;
}

function parseAppNow(raw) {
  if (raw === null) return null;
  // Bắt buộc có múi giờ để "hôm nay" không phụ thuộc múi giờ của máy chạy.
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(raw)) {
    stop(`APP_NOW phải là ISO 8601 có múi giờ, ví dụ 2026-10-23T14:00:00+07:00 (đang là "${raw}").`);
  }
  const ms = Date.parse(raw);
  if (Number.isNaN(ms)) stop(`APP_NOW không phải thời điểm hợp lệ (đang là "${raw}").`);
  return ms;
}

function resolveUploadDir(raw) {
  const dir = path.resolve(SERVER_ROOT, raw);
  const rel = path.relative(SRC_DIR, dir);
  if (rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))) {
    stop(`UPLOAD_DIR phải nằm ngoài server/src/ (đang là "${raw}").`);
  }
  return dir;
}

// Một origin cụ thể (scheme://host[:port]) được phép gọi API từ trình duyệt (S3). Trống → không CORS (Vite proxy).
// Không nhận "*" hay danh sách: chỉ đúng một origin.
function parseCorsOrigin(raw) {
  if (raw === null) return null;
  let origin;
  try {
    origin = new URL(raw).origin;
  } catch {
    origin = null;
  }
  if (!origin || origin === 'null' || origin !== raw) {
    stop(
      `CORS_ORIGIN phải là đúng một origin dạng http(s)://host[:port], không có "/" cuối, không "*" (đang là "${raw}"). Để trống nếu không cần CORS.`,
    );
  }
  return origin;
}

// HS256 cần khoá đủ dài để không đoán được: tối thiểu 32 ký tự.
const JWT_SECRET_MIN_LENGTH = 32;
const jwtSecret = required('JWT_SECRET');
if (jwtSecret.length < JWT_SECRET_MIN_LENGTH) {
  stop(
    `JWT_SECRET phải dài tối thiểu ${JWT_SECRET_MIN_LENGTH} ký tự (đang có ${jwtSecret.length}). Đặt một chuỗi ngẫu nhiên dài trong server/.env.`,
  );
}
const databaseUrl = required('DATABASE_URL');
const appNowMs = parseAppNow(optionalSecret('APP_NOW'));

const config = Object.freeze({
  serverRoot: SERVER_ROOT,
  port: positiveInt('PORT', 3001),
  databaseUrl,
  jwt: Object.freeze({
    secret: jwtSecret,
    expiresInSeconds: expiresInSeconds(optional('JWT_EXPIRES_IN', '2h')),
    algorithm: 'HS256',
  }),
  uploadDir: resolveUploadDir(optional('UPLOAD_DIR', './uploads')),
  uploadMaxBytes: positiveInt('UPLOAD_MAX_BYTES', 5242880),
  paymentTtlMinutes: positiveInt('PAYMENT_TTL_MINUTES', 15),
  studioAddress: optional('STUDIO_ADDRESS', ''),
  corsOrigin: parseCorsOrigin(optional('CORS_ORIGIN', '').trim() || null),
  vnpay: Object.freeze({
    // Bắt buộc (R8): thiếu → server dừng với tên biến, như JWT_SECRET. Hợp đồng không ghi giá trị mặc định nào.
    tmnCode: required('VNP_TMN_CODE'),
    hashSecret: required('VNP_HASH_SECRET'),
    url: required('VNP_URL'),
    returnUrl: required('VNP_RETURN_URL'),
  }),
  smtp: Object.freeze({
    host: optional('SMTP_HOST', 'localhost'),
    port: positiveInt('SMTP_PORT', 1025),
    user: optionalSecret('SMTP_USER'),
    pass: optionalSecret('SMTP_PASS'),
    from: optional('MAIL_FROM', 'GradStudio <no-reply@gradstudio.test>'),
  }),
});

// "Hôm nay" của nghiệp vụ: chỉ dùng để xét nhắc lịch đến hạn (C12).
// Thiếu APP_NOW thì dùng đồng hồ thật.
export function appNow() {
  return new Date(appNowMs ?? Date.now());
}

// Đồng hồ thật: thời điểm tạo bản ghi, hạn lần thanh toán, vnp_CreateDate / vnp_ExpireDate (C2).
export function realNow() {
  return new Date();
}

export default config;
