// Superadmin: tài khoản Admin và cài đặt hệ thống (docs/api/11-admin.md; PO PA#3 số 1; PO PA#4 C4, C13).
// - Chỉ xem và tạo Admin; vai trò tài khoản mới luôn là admin (không lấy từ body).
// - Cài đặt chỉ áp dụng cho việc về sau: booking và nhắc lịch đã có giữ nguyên (C4, C13).
import bcrypt from 'bcryptjs';
import { query } from '../db/pool.js';
import { findUserByEmailOrId, insertAdmin, listAdmins } from '../db/users.js';
import { getSettings, saveSettings } from '../db/settings.js';
import { realNow } from '../config.js';
import { conflict } from '../errors.js';
import { toStudioIso } from '../time.js';

// Cùng độ khó với seed (server/scripts/seed.js).
const BCRYPT_ROUNDS = 10;
const UNIQUE_VIOLATION = '23505';

const present = (admin) => ({ ...admin, createdAt: toStudioIso(admin.createdAt) });
const emailTaken = (email) => conflict(`Email ${email} đã có tài khoản.`);

export async function admins() {
  return (await listAdmins({ query })).map(present);
}

/**
 * @param {{name: string, email: string, password: string}} input đã kiểm bằng zod: name đã trim, email chữ thường
 */
export async function createAdmin({ name, email, password }) {
  // id = u-<phần trước @ của email> (11-admin.md).
  const id = `u-${email.slice(0, email.lastIndexOf('@'))}`;
  const existing = await findUserByEmailOrId({ query }, email, id);
  if (existing.some((u) => u.email === email)) throw emailTaken(email);
  if (existing.length > 0) throw conflict(`Đã có tài khoản mã ${id}, hãy dùng email khác.`);

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  try {
    return present(await insertAdmin({ query }, { id, name, email, passwordHash, now: realNow() }));
  } catch (err) {
    // Hai lần tạo cùng lúc: ràng buộc UNIQUE / PRIMARY KEY của CSDL quyết định.
    if (err?.code === UNIQUE_VIOLATION) {
      throw err.constraint === 'users_email_key'
        ? emailTaken(email)
        : conflict(`Đã có tài khoản mã ${id}, hãy dùng email khác.`);
    }
    throw err;
  }
}

export async function settings() {
  return getSettings({ query });
}

export async function updateSettings(input) {
  return saveSettings({ query }, input);
}
