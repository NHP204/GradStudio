// Truy vấn lần thanh toán (docs/api/07-payments.md). Dữ liệu của request luôn là tham số $1, $2….
// Mọi hàm nhận `db` có db.query(text, params) — tx của transaction() khi ghi.

/**
 * Lần thanh toán khách được xem — quyền nằm trong WHERE (b.customer_id = $2). null nếu không có / không phải của khách.
 */
export async function findCustomerPayment(db, id, customerId) {
  const { rows } = await db.query(FIND_CUSTOMER_PAYMENT, [id, customerId]);
  return rows[0] ?? null;
}

export async function paymentExists(db, id) {
  const { rows } = await db.query('SELECT 1 FROM payments WHERE id = $1', [id]);
  return rows.length > 0;
}

/** Lần thanh toán theo vnp_TxnRef, khoá dòng tới hết giao dịch (kết quả gửi lặp / song song áp dụng một lần). */
export async function lockPaymentByTxnRef(db, txnRef) {
  const { rows } = await db.query(LOCK_BY_TXN_REF, [txnRef]);
  return rows[0] ?? null;
}

export async function getPaymentById(db, id) {
  const { rows } = await db.query(GET_BY_ID, [id]);
  return rows[0] ?? null;
}

/** Lần cùng loại Chờ thanh toán còn hạn của booking (theo đồng hồ thật); null nếu không có. */
export async function openPaymentOfKind(db, bookingCode, kind, now) {
  const { rows } = await db.query(
    `SELECT expires_at AS "expiresAt"
       FROM payments
      WHERE booking_code = $1 AND kind = $2 AND status = 'Chờ thanh toán' AND expires_at > $3
      ORDER BY expires_at DESC
      LIMIT 1`,
    [bookingCode, kind, now],
  );
  return rows[0] ?? null;
}

/**
 * @param {{id: string, number: number, bookingCode: string, kind: 'deposit'|'remainder', amount: number,
 *          txnRef: string, createdAt: Date, expiresAt: Date}} p
 */
export async function insertPayment(db, p) {
  await db.query(
    `INSERT INTO payments (id, number, booking_code, kind, amount, status, txn_ref, created_at, expires_at)
     VALUES ($1, $2, $3, $4, $5, 'Chờ thanh toán', $6, $7, $8)`,
    [p.id, p.number, p.bookingCode, p.kind, p.amount, p.txnRef, p.createdAt, p.expiresAt],
  );
}

/**
 * Ghi kết quả VNPay đã kiểm chữ ký (một lần): trạng thái, tham số VNPay và câu trả lời để gửi lại y hệt khi nhận lặp.
 * @param {{id: string, status: 'Thành công'|'Thất bại', responseCode: string|null, transactionStatus: string|null,
 *          transactionNo: string|null, payDate: Date, now: Date, slotHeld: boolean, reason: string|null, message: string}} r
 */
export async function saveResult(db, r) {
  await db.query(
    `UPDATE payments
        SET status = $2, vnp_response_code = $3, vnp_transaction_status = $4, vnp_transaction_no = $5,
            vnp_pay_date = $6, result_at = $7, result_slot_held = $8, result_reason = $9, result_message = $10
      WHERE id = $1 AND result_at IS NULL`,
    [
      r.id,
      r.status,
      r.responseCode,
      r.transactionStatus,
      r.transactionNo,
      r.payDate,
      r.now,
      r.slotHeld,
      r.reason,
      r.message,
    ],
  );
}

/** Đánh dấu một khoản của booking Đã thanh toán; remainder thì khoá danh sách ảnh đã lưu (PO #9, C10). */
export async function markPaid(db, bookingCode, kind) {
  if (kind === 'deposit') {
    await db.query("UPDATE bookings SET deposit_status = 'Đã thanh toán' WHERE code = $1", [bookingCode]);
  } else {
    await db.query("UPDATE bookings SET remainder_status = 'Đã thanh toán', selection_locked = true WHERE code = $1", [
      bookingCode,
    ]);
  }
}

/** Khách đã lưu danh sách ảnh chọn (ít nhất 1 ảnh) chưa. */
export async function hasSelection(db, bookingCode) {
  const { rows } = await db.query('SELECT 1 FROM photo_selections WHERE booking_code = $1 LIMIT 1', [bookingCode]);
  return rows.length > 0;
}

const FIND_CUSTOMER_PAYMENT = `
  SELECT p.id, p.number, p.booking_code AS "bookingCode", p.kind, p.amount, p.status, p.txn_ref AS "txnRef",
         p.created_at AS "createdAt", p.expires_at AS "expiresAt", p.result_at AS "resultAt",
         p.result_slot_held AS "resultSlotHeld", p.result_reason AS "resultReason", p.result_message AS "resultMessage",
         b.customer_id AS "customerId"
    FROM payments p
    JOIN bookings b ON b.code = p.booking_code
   WHERE p.id = $1 AND b.customer_id = $2`;

const LOCK_BY_TXN_REF = `
  SELECT p.id, p.number, p.booking_code AS "bookingCode", p.kind, p.amount, p.status, p.txn_ref AS "txnRef",
         p.created_at AS "createdAt", p.expires_at AS "expiresAt", p.result_at AS "resultAt",
         p.result_slot_held AS "resultSlotHeld", p.result_reason AS "resultReason", p.result_message AS "resultMessage",
         b.customer_id AS "customerId"
    FROM payments p
    JOIN bookings b ON b.code = p.booking_code
   WHERE p.txn_ref = $1
     FOR UPDATE OF p`;

const GET_BY_ID = `
  SELECT p.id, p.number, p.booking_code AS "bookingCode", p.kind, p.amount, p.status, p.txn_ref AS "txnRef",
         p.created_at AS "createdAt", p.expires_at AS "expiresAt", p.result_at AS "resultAt",
         p.result_slot_held AS "resultSlotHeld", p.result_reason AS "resultReason", p.result_message AS "resultMessage",
         b.customer_id AS "customerId"
    FROM payments p
    JOIN bookings b ON b.code = p.booking_code
   WHERE p.id = $1`;
