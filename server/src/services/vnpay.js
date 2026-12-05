// VNPay 2.1.0 (sandbox) — ký địa chỉ thanh toán và kiểm chữ ký của kết quả (docs/api/07-payments.md, rubric R8).
// Chữ ký: HMAC-SHA512 bằng VNP_HASH_SECRET trên mọi tham số vnp_* trừ vnp_SecureHash và vnp_SecureHashType,
// sắp xếp theo tên, mã hoá URL như mã mẫu của VNPay (encodeURIComponent, khoảng trắng thành "+").
// Kết quả có chữ ký sai không được tin ở bất kỳ trường nào.
import crypto from 'node:crypto';
import config from '../config.js';

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Có đủ cấu hình VNPay không (thiếu thì không tạo được lần thanh toán). */
export function vnpayConfigured() {
  const { tmnCode, hashSecret, url, returnUrl } = config.vnpay;
  return Boolean(tmnCode && hashSecret && url && returnUrl);
}

const encode = (value) => encodeURIComponent(String(value)).replace(/%20/g, '+');

/** Chuỗi được ký: các cặp tên=giá trị đã mã hoá, sắp xếp theo tên, nối bằng "&". */
function signData(params) {
  return Object.keys(params)
    .filter((key) => key.startsWith('vnp_') && key !== 'vnp_SecureHash' && key !== 'vnp_SecureHashType')
    .sort()
    .map((key) => `${encode(key)}=${encode(params[key])}`)
    .join('&');
}

function hmac(params) {
  return crypto.createHmac('sha512', config.vnpay.hashSecret).update(Buffer.from(signData(params), 'utf8')).digest('hex');
}

/** Thời điểm theo giờ Việt Nam (GMT+7), dạng yyyyMMddHHmmss của VNPay. */
export function toVnpDate(date) {
  return new Date(date.getTime() + VN_OFFSET_MS).toISOString().replace(/[-:T]/g, '').slice(0, 14);
}

/** yyyyMMddHHmmss (GMT+7) → Date; null nếu sai dạng. */
export function fromVnpDate(value) {
  const match = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(value ?? '');
  if (!match) return null;
  const [, y, mo, d, h, mi, s] = match.map(Number);
  const ms = Date.UTC(y, mo - 1, d, h, mi, s) - VN_OFFSET_MS;
  const date = new Date(ms);
  // Loại ngày giờ không có thật (tháng 13, ngày 32…).
  return toVnpDate(date) === value ? date : null;
}

/**
 * Địa chỉ trang thanh toán VNPay cho một lần thanh toán.
 * @param {{txnRef: string, amount: number, orderInfo: string, ipAddr: string, createdAt: Date, expiresAt: Date}} p
 */
export function paymentUrl(p) {
  const params = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: config.vnpay.tmnCode,
    vnp_Amount: String(p.amount * 100),
    vnp_CurrCode: 'VND',
    vnp_TxnRef: p.txnRef,
    vnp_OrderInfo: p.orderInfo,
    vnp_OrderType: 'other',
    vnp_Locale: 'vn',
    vnp_ReturnUrl: config.vnpay.returnUrl,
    vnp_IpAddr: p.ipAddr,
    vnp_CreateDate: toVnpDate(p.createdAt),
    vnp_ExpireDate: toVnpDate(p.expiresAt),
  };
  const query = `${signData(params)}&vnp_SecureHash=${hmac(params)}`;
  return `${config.vnpay.url}?${query}`;
}

/**
 * Chữ ký của kết quả VNPay có đúng không. So sánh thời gian hằng (timingSafeEqual) trên hex chữ thường.
 * @param {Record<string, string>} params
 * @returns {'missing' | 'invalid' | 'valid'}
 */
export function checkSignature(params) {
  const given = params.vnp_SecureHash;
  if (typeof given !== 'string' || given === '') return 'missing';
  const expected = Buffer.from(hmac(params), 'utf8');
  const actual = Buffer.from(given.toLowerCase(), 'utf8');
  if (actual.length !== expected.length) return 'invalid';
  return crypto.timingSafeEqual(actual, expected) ? 'valid' : 'invalid';
}
