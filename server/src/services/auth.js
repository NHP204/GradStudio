// Đăng nhập và token (docs/api/01-auth.md).
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config.js';
import { findLoginByEmail } from '../db/users.js';
import { unauthenticated } from '../errors.js';

export const WRONG_CREDENTIALS_MESSAGE = 'Email hoặc mật khẩu không đúng.';

// Hash giả cùng độ khó với seed: email không tồn tại vẫn chạy một lần bcrypt.compare,
// để thời gian trả lời không lộ email nào có tài khoản.
const DUMMY_HASH = bcrypt.hashSync('khong-phai-mat-khau-cua-ai', 10);

/** @param {{id: string, role: string}} user */
export function signToken(user) {
  return jwt.sign({ role: user.role }, config.jwt.secret, {
    algorithm: config.jwt.algorithm,
    expiresIn: config.jwt.expiresInSeconds,
    subject: user.id,
  });
}

/**
 * Kiểm chữ ký và hạn; chỉ chấp nhận HS256. Ném lỗi của jsonwebtoken khi token không hợp lệ.
 * @param {string} token
 * @returns {{sub: string, role: string}}
 */
export function verifyToken(token) {
  const payload = jwt.verify(token, config.jwt.secret, { algorithms: [config.jwt.algorithm] });
  if (typeof payload !== 'object' || typeof payload.sub !== 'string' || typeof payload.role !== 'string') {
    throw new jwt.JsonWebTokenError('payload không đúng dạng');
  }
  return payload;
}

/**
 * Email đã chuẩn hoá, mật khẩu đã kiểm dạng. Sai email hay sai mật khẩu: cùng một lỗi 401.
 * @param {{email: string, password: string}} credentials
 */
export async function login({ email, password }) {
  const account = await findLoginByEmail(email);
  const matches = await bcrypt.compare(password, account?.passwordHash ?? DUMMY_HASH);
  if (!account || !matches) throw unauthenticated(WRONG_CREDENTIALS_MESSAGE);

  const user = { id: account.id, name: account.name, role: account.role };
  return { token: signToken(user), user };
}
