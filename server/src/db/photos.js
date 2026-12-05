// Truy vấn ảnh xem trước, ảnh chọn, link file, Nhận ảnh (docs/api/10-photos.md). Dữ liệu request luôn là $1, $2….

/** Ảnh của booking theo thứ tự id (seq). */
export async function listPhotos(db, bookingCode) {
  const { rows } = await db.query(
    'SELECT id, alt FROM photos WHERE booking_code = $1 ORDER BY seq',
    [bookingCode],
  );
  return rows;
}

/** Một ảnh của chính booking đó (R5: ảnh booking khác không bao giờ khớp); null nếu không có. */
export async function findBookingPhoto(db, bookingCode, photoId) {
  const { rows } = await db.query(
    'SELECT id, file_name AS "fileName", mime FROM photos WHERE booking_code = $1 AND id = $2',
    [bookingCode, photoId],
  );
  return rows[0] ?? null;
}

/** Các id trong danh sách thuộc booking này. */
export async function photoIdsOfBooking(db, bookingCode, photoIds) {
  const { rows } = await db.query(
    'SELECT id FROM photos WHERE booking_code = $1 AND id = ANY($2::text[])',
    [bookingCode, photoIds],
  );
  return new Set(rows.map((r) => r.id));
}

/** Giới hạn chọn (editedPhotos của gói), khoá và số ảnh cuối của booking, khoá dòng booking tới hết giao dịch. */
export async function lockGallery(db, bookingCode) {
  const { rows } = await db.query(
    `SELECT b.code, b.status, b.selection_locked AS locked, b.photo_seq AS "photoSeq", pk.edited_photos AS "limit"
       FROM bookings b
       JOIN packages pk ON pk.id = b.package_id
      WHERE b.code = $1
        FOR UPDATE OF b`,
    [bookingCode],
  );
  return rows[0] ?? null;
}

/** Giới hạn và khoá (đọc, không khoá dòng). */
export async function galleryInfo(db, bookingCode) {
  const { rows } = await db.query(
    `SELECT b.selection_locked AS locked, pk.edited_photos AS "limit"
       FROM bookings b
       JOIN packages pk ON pk.id = b.package_id
      WHERE b.code = $1`,
    [bookingCode],
  );
  return rows[0] ?? null;
}

/** Danh sách đã chọn, theo thứ tự khách gửi. */
export async function listSelection(db, bookingCode) {
  const { rows } = await db.query(
    'SELECT photo_id FROM photo_selections WHERE booking_code = $1 ORDER BY position',
    [bookingCode],
  );
  return rows.map((r) => r.photo_id);
}

/** Lưu danh sách mới thay hẳn danh sách cũ (PO #9). */
export async function replaceSelection(db, bookingCode, photoIds) {
  await db.query('DELETE FROM photo_selections WHERE booking_code = $1', [bookingCode]);
  for (const [i, photoId] of photoIds.entries()) {
    await db.query(
      'INSERT INTO photo_selections (booking_code, photo_id, position) VALUES ($1, $2, $3)',
      [bookingCode, photoId, i + 1],
    );
  }
}

/**
 * Ghi một ảnh vừa tải và tăng photo_seq của booking.
 * @param {{bookingCode: string, id: string, seq: number, fileName: string, mime: string, sizeBytes: number,
 *          alt: string, uploadedBy: string, now: Date}} p
 */
export async function insertPhoto(db, p) {
  await db.query(
    `INSERT INTO photos (booking_code, id, seq, file_name, mime, size_bytes, alt, uploaded_by, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [p.bookingCode, p.id, p.seq, p.fileName, p.mime, p.sizeBytes, p.alt, p.uploadedBy, p.now],
  );
  await db.query('UPDATE bookings SET photo_seq = $2 WHERE code = $1', [p.bookingCode, p.seq]);
}

/** Thêm hoặc thay link file hoàn thiện. */
export async function setFinalLink(db, bookingCode, url) {
  await db.query('UPDATE bookings SET final_link = $2 WHERE code = $1', [bookingCode, url]);
}

/** Trạng thái việc Chỉnh ảnh của booking; null nếu chưa có việc. */
export async function editJobStatus(db, bookingCode) {
  const { rows } = await db.query(
    "SELECT status FROM jobs WHERE booking_code = $1 AND kind = 'Chỉnh ảnh'",
    [bookingCode],
  );
  return rows[0]?.status ?? null;
}

/** Nhận ảnh: hội thoại gắn với booking → Hoàn thành (PO #4); updatedAt giữ nguyên (không có tin mới). */
export async function completeConversation(db, conversationId) {
  const { rows } = await db.query(
    `UPDATE conversations SET status = 'Hoàn thành' WHERE id = $1
     RETURNING id, status, updated_at AS "updatedAt"`,
    [conversationId],
  );
  return rows[0];
}
