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

const ADMIN_COLUMNS = 'id, name, email, created_at AS "createdAt"';

/** Tài khoản Admin (vai trò admin), cũ nhất trước (11-admin.md, G11). */
export async function listAdmins(db) {
  const { rows } = await db.query(
    `SELECT ${ADMIN_COLUMNS} FROM users WHERE role = 'admin' ORDER BY created_at, id`,
    [],
  );
  return rows;
}

/** Có tài khoản nào (mọi vai trò) dùng email đã chuẩn hoá này, hoặc id này không. */
export async function findUserByEmailOrId(db, email, id) {
  const { rows } = await db.query('SELECT id, email FROM users WHERE email = $1 OR id = $2', [email, id]);
  return rows;
}

/**
 * Tạo tài khoản Admin. Vai trò cố định 'admin' trong câu SQL, không nhận từ tham số.
 * @param {{id: string, name: string, email: string, passwordHash: string, now: Date}} a
 */
export async function insertAdmin(db, a) {
  const { rows } = await db.query(
    `INSERT INTO users (id, email, password_hash, name, full_name, role, note, created_at)
     VALUES ($1, $2, $3, $4, $4, 'admin', NULL, $5)
     RETURNING ${ADMIN_COLUMNS}`,
    [a.id, a.email, a.passwordHash, a.name, a.now],
  );
  return rows[0];
}
