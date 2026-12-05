// Kết nối PostgreSQL qua DATABASE_URL (config) — cách duy nhất tìm CSDL.
// Mọi truy vấn đi qua query(text, params): dữ liệu của request luôn là tham số $1, $2…,
// không bao giờ ghép vào chuỗi SQL.
import pg from 'pg';
import config from '../config.js';

// DATE (oid 1082) giữ nguyên chuỗi 'YYYY-MM-DD': tránh lệch ngày theo múi giờ của máy chạy.
pg.types.setTypeParser(1082, (value) => value);
// BIGINT (oid 20) → number: tiền và bộ đếm của ứng dụng nằm xa giới hạn số nguyên an toàn.
pg.types.setTypeParser(20, (value) => Number(value));

export const pool = new pg.Pool({ connectionString: config.databaseUrl });

pool.on('error', (err) => {
  // Lỗi của kết nối rảnh trong pool (ví dụ CSDL khởi động lại) — ghi lại, không làm sập tiến trình.
  console.error('[db] lỗi kết nối rảnh:', err.message);
});

function checkArgs(text, params) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new TypeError('query(text, params): text phải là chuỗi SQL cố định.');
  }
  if (!Array.isArray(params)) {
    throw new TypeError('query(text, params): params phải là mảng giá trị cho $1, $2…');
  }
}

/**
 * Chạy một câu SQL có tham số.
 * @param {string} text  SQL cố định, giá trị viết bằng $1, $2…
 * @param {unknown[]} [params]
 */
export async function query(text, params = []) {
  checkArgs(text, params);
  return pool.query(text, params);
}

/**
 * Chạy fn trong một giao dịch. fn nhận tx có tx.query(text, params) cùng quy tắc như query().
 * fn ném lỗi → ROLLBACK và ném lại; xong → COMMIT.
 * @template T
 * @param {(tx: {query: typeof query}) => Promise<T>} fn
 * @returns {Promise<T>}
 */
export async function transaction(fn) {
  const client = await pool.connect();
  const tx = {
    query(text, params = []) {
      checkArgs(text, params);
      return client.query(text, params);
    },
  };
  try {
    await client.query('BEGIN');
    const result = await fn(tx);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Lấy số tiếp theo của một bộ đếm (bảng counters) trong giao dịch — không có lỗ hổng số khi ROLLBACK.
 * Tên bộ đếm: 'proposal' (p-n), 'booking' (GS-n), 'payment' (PAY-n), 'booking_request' (br-n), 'conversation'.
 * @param {{query: typeof query}} tx
 * @param {string} name
 */
export async function nextCounter(tx, name) {
  const { rows } = await tx.query(
    'UPDATE counters SET value = value + 1 WHERE name = $1 RETURNING value',
    [name],
  );
  if (rows.length === 0) throw new Error(`Không có bộ đếm "${name}" trong bảng counters.`);
  return rows[0].value;
}

export async function closePool() {
  await pool.end();
}
