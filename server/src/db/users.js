// Truy vấn bảng users. Dữ liệu của request luôn là tham số $1.
import { query } from './pool.js';

/**
 * Tài khoản đăng nhập được (có mật khẩu) theo email đã chuẩn hoá (bỏ khoảng trắng, chữ thường).
 * @param {string} email
 * @returns {Promise<{id: string, name: string, role: string, passwordHash: string} | null>}
 */
export async function findLoginByEmail(email) {
  const { rows } = await query(
    `SELECT id, name, role, password_hash AS "passwordHash"
       FROM users
      WHERE email = $1 AND password_hash IS NOT NULL`,
    [email],
  );
  return rows[0] ?? null;
}

/**
 * Tài khoản đăng nhập được theo id (sub của token).
 * @param {string} id
 * @returns {Promise<{id: string, name: string, role: string} | null>}
 */
export async function findLoginById(id) {
  const { rows } = await query(
    `SELECT id, name, role
       FROM users
      WHERE id = $1 AND password_hash IS NOT NULL`,
    [id],
  );
  return rows[0] ?? null;
}
