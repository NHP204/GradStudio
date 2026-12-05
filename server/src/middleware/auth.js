// requireAuth: Bearer JWT → req.user. requireRole(...roles): vai trò (lấy từ token) không khớp → 403.
// Vai trò và id người dùng chỉ lấy từ token đã kiểm chữ ký, không bao giờ từ body/query.
import { findLoginById } from '../db/users.js';
import { forbidden, unauthenticated } from '../errors.js';
import { verifyToken } from '../services/auth.js';

const INVALID_TOKEN_MESSAGE = 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.';

export async function requireAuth(req, res, next) {
  const header = req.get('Authorization');
  if (!header) throw unauthenticated();

  const match = /^Bearer ([^\s]+)$/.exec(header);
  if (!match) throw unauthenticated(INVALID_TOKEN_MESSAGE);

  let payload;
  try {
    payload = verifyToken(match[1]);
  } catch {
    throw unauthenticated(INVALID_TOKEN_MESSAGE);
  }

  // Token phải ứng với một tài khoản còn đăng nhập được, cùng vai trò đã ký trong token.
  const user = await findLoginById(payload.sub);
  if (!user || user.role !== payload.role) throw unauthenticated(INVALID_TOKEN_MESSAGE);

  req.user = user;
  next();
}

/** @param {...('customer'|'admin'|'staff'|'superadmin')} roles */
export function requireRole(...roles) {
  return requireRoleWithMessage(roles, undefined);
}

/**
 * Như requireRole, với câu 403 riêng mà hợp đồng ghi cho endpoint đó.
 * @param {Array<'customer'|'admin'|'staff'|'superadmin'>} roles
 * @param {string | undefined} message
 */
export function requireRoleWithMessage(roles, message) {
  return (req, res, next) => {
    if (!req.user) throw unauthenticated();
    if (!roles.includes(req.user.role)) throw forbidden(message);
    next();
  };
}
