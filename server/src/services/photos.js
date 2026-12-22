// Ảnh xem trước, chọn ảnh, link file hoàn thiện, Nhận ảnh (docs/api/10-photos.md; PO PA#4 A1, C8–C11; rubric R5, R6, S4, S5).
// - Upload (S5): kiểm byte đầu TRƯỚC khi ghi; tên file do máy chủ tạo (UUID + đuôi theo loại thật) trong UPLOAD_DIR;
//   đường dẫn cuối phải còn nằm trong UPLOAD_DIR; bị từ chối thì không ghi gì.
// - Quyền: khách chủ booking, nhân viên được giao, Admin — lọc trong câu truy vấn (findVisibleBooking).
// - Chọn ảnh 1…limit ảnh của chính booking (R5), khoá khi trả 70% (services/payments.js, markPaid).
// - Link chỉ khi đã trả đủ và việc Chỉnh ảnh Hoàn thành (C11); Nhận ảnh khi đã trả đủ và có link → booking và hội thoại
//   Hoàn thành trong một transaction (R6, PO #4).
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import config, { realNow } from '../config.js';
import { query, transaction } from '../db/pool.js';
import { bookingExists, findVisibleBooking, getBooking, lockBooking, setBookingStatus } from '../db/bookings.js';
import {
  completeConversation,
  editJobStatus,
  findBookingPhoto,
  galleryInfo,
  insertPhoto,
  listPhotos,
  listSelection,
  lockGallery,
  photoIdsOfBooking,
  replaceSelection,
  setFinalLink,
} from '../db/photos.js';
import { conflict, forbidden, notFound, validationError } from '../errors.js';
import { toStudioIso } from '../time.js';

const db = { query };
const PAID = 'Đã thanh toán';

const viewerOf = (user) => (user.role === 'admin' ? null : { id: user.id, role: user.role });
const photoUrl = (code, id) => `/api/bookings/${code}/photos/${id}/file`;
const photoView = (code, p) => ({ id: p.id, url: photoUrl(code, p.id), alt: p.alt });

/** Booking người gọi được xem (quyền trong WHERE); 404 nếu không có, 403 nếu không phải chủ / không được giao. */
async function visibleBooking(dbOrTx, user, code, forbiddenMessage) {
  const booking = await findVisibleBooking(dbOrTx, code, viewerOf(user));
  if (booking) return booking;
  if (await bookingExists(dbOrTx, code)) throw forbidden(forbiddenMessage);
  throw notFound(`Không tìm thấy booking ${code}.`);
}

// ------------------------------------------------------------------ upload (S5)

const SIGNATURES = [
  { mime: 'image/png', ext: 'png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { mime: 'image/jpeg', ext: 'jpg', bytes: [0xff, 0xd8, 0xff] },
];

/** Loại ảnh theo byte đầu của file; null nếu không phải JPEG/PNG (tên file và Content-Type khai báo không được tin). */
export function sniffImage(buffer) {
  return SIGNATURES.find((s) => buffer.length >= s.bytes.length && s.bytes.every((b, i) => buffer[i] === b)) ?? null;
}

/** Đường dẫn trong UPLOAD_DIR của một tên file do máy chủ tạo; ném lỗi nếu đường dẫn thoát ra ngoài. */
function storedPath(fileName) {
  const dir = path.resolve(config.uploadDir);
  const full = path.resolve(dir, fileName);
  if (path.dirname(full) !== dir) throw new Error(`Đường dẫn ảnh nằm ngoài UPLOAD_DIR: ${fileName}`);
  return full;
}

/** Kiểm quyền tải ảnh trước khi đọc file (thứ tự 404 → 403 đứng trước 413/400). */
export async function checkUploadAccess(staff, code) {
  await visibleBooking(db, staff, code, 'Bạn không được giao trong booking này.');
}

const altSchema = z
  .string({ error: 'Mô tả ảnh phải là chuỗi.' })
  .trim()
  .max(200, 'Mô tả ảnh tối đa 200 ký tự.')
  .optional();

/**
 * POST /api/bookings/:code/photos — file đã được multer đọc vào bộ nhớ (giới hạn UPLOAD_MAX_BYTES).
 * Thứ tự còn lại: 400 (file, alt) → 409 (booking không Đã đặt lịch).
 * @param {{id: string}} staff
 * @param {{buffer: Buffer} | undefined} file
 */
export async function uploadPhoto(staff, code, file, body) {
  const fields = {};
  const type = file ? sniffImage(file.buffer) : null;
  if (!file) fields.file = 'Chọn một file ảnh (multipart/form-data, trường file).';
  else if (!type) fields.file = 'Chỉ nhận ảnh JPEG hoặc PNG.';
  const alt = altSchema.safeParse(body?.alt === '' ? undefined : body?.alt);
  if (!alt.success) fields.alt = alt.error.issues[0].message;
  if (Object.keys(fields).length > 0) throw validationError(fields);

  return transaction(async (tx) => {
    const gallery = await lockGallery(tx, code);
    if (gallery.status !== 'Đã đặt lịch') {
      throw conflict(`Booking ${code} không ở trạng thái Đã đặt lịch, chưa tải ảnh được.`);
    }
    const seq = gallery.photoSeq + 1;
    const id = `p-${String(seq).padStart(2, '0')}`;
    const fileName = `${crypto.randomUUID()}.${type.ext}`;
    const fullPath = storedPath(fileName);

    // Ghi file (tên mới, không ghi đè) rồi ghi CSDL; CSDL lỗi thì xoá file vừa ghi để không còn file mồ côi.
    await fs.writeFile(fullPath, file.buffer, { flag: 'wx' });
    try {
      const photo = { id, alt: alt.data ?? `Ảnh xem trước ${id}` };
      await insertPhoto(tx, {
        bookingCode: code,
        id,
        seq,
        fileName,
        mime: type.mime,
        sizeBytes: file.buffer.length,
        alt: photo.alt,
        uploadedBy: staff.id,
        now: realNow(),
      });
      return { photo: photoView(code, photo) };
    } catch (err) {
      await fs.rm(fullPath, { force: true });
      throw err;
    }
  });
}

// ------------------------------------------------------------------ xem

/** GET /api/bookings/:code/photos — gallery. */
export async function galleryFor(user, code) {
  await visibleBooking(db, user, code, 'Bạn không có quyền xem ảnh của booking này.');
  const [info, photos, selected] = await Promise.all([
    galleryInfo(db, code),
    listPhotos(db, code),
    listSelection(db, code),
  ]);
  return { limit: info.limit, selected, locked: info.locked, photos: photos.map((p) => photoView(code, p)) };
}

/** GET …/photos/:photoId/file — {path, mime} của file đã lưu; 404 nếu ảnh không thuộc booking. */
export async function photoFileFor(user, code, photoId) {
  await visibleBooking(db, user, code, 'Bạn không có quyền xem ảnh của booking này.');
  const photo = await findBookingPhoto(db, code, photoId);
  if (!photo) throw notFound(`Không tìm thấy ảnh ${photoId} trong booking ${code}.`);
  return { path: storedPath(photo.fileName), mime: photo.mime };
}

// ------------------------------------------------------------------ chọn ảnh (R5)

const IDS_MESSAGE = 'Gửi danh sách id ảnh (photoIds).';
const selectionBody = z.object({ photoIds: z.array(z.string({ error: IDS_MESSAGE }), { error: IDS_MESSAGE }) });

/** PUT /api/bookings/:code/selection — khách chủ booking. Thứ tự: 404 → 403 → 400 → 409. */
export async function saveSelection(customer, code, body) {
  return transaction(async (tx) => {
    await visibleBooking(tx, customer, code, 'Bạn không có quyền chọn ảnh của booking này.');
    const gallery = await lockGallery(tx, code);

    const parsed = selectionBody.safeParse(body ?? {});
    if (!parsed.success) throw validationError({ photoIds: IDS_MESSAGE });
    const { photoIds } = parsed.data;
    if (photoIds.length === 0) throw validationError({ photoIds: 'Chọn ít nhất 1 ảnh.' });
    if (photoIds.length > gallery.limit) {
      throw validationError({ photoIds: `Chọn tối đa ${gallery.limit} ảnh (bạn đã chọn ${photoIds.length}).` });
    }
    if (new Set(photoIds).size !== photoIds.length) throw validationError({ photoIds: 'Mỗi ảnh chỉ chọn một lần.' });
    const owned = await photoIdsOfBooking(tx, code, photoIds);
    const foreign = photoIds.find((id) => !owned.has(id));
    if (foreign) throw validationError({ photoIds: `Ảnh ${foreign} không thuộc booking ${code}.` });

    if (gallery.locked) throw conflict('Bạn đã thanh toán phần còn lại, danh sách ảnh đã khoá.');
    if (gallery.status !== 'Đã đặt lịch') {
      throw conflict(`Booking ${code} không ở trạng thái Đã đặt lịch, không đổi ảnh chọn được.`);
    }

    await replaceSelection(tx, code, photoIds);
    return { limit: gallery.limit, selected: photoIds, locked: false };
  });
}

// ------------------------------------------------------------------ link file hoàn thiện (C11)

const URL_MESSAGE = 'Link phải bắt đầu bằng https://';
const linkBody = z.object({
  url: z
    .string({ error: 'Vui lòng nhập link file ảnh hoàn thiện.' })
    .trim()
    .min(1, 'Vui lòng nhập link file ảnh hoàn thiện.')
    .max(500, 'Link tối đa 500 ký tự.')
    .refine((v) => v.startsWith('https://'), URL_MESSAGE)
    .refine((v) => {
      try {
        return new URL(v).protocol === 'https:';
      } catch {
        return false;
      }
    }, 'Link không hợp lệ.'),
});

/** PUT /api/bookings/:code/final-link — chỉ Admin. Thứ tự: 404 → 400 → 409. */
export async function putFinalLink(code, body) {
  return transaction(async (tx) => {
    const booking = await lockBooking(tx, code);
    if (!booking) throw notFound(`Không tìm thấy booking ${code}.`);

    const parsed = linkBody.safeParse(body ?? {});
    if (!parsed.success) throw validationError({ url: parsed.error.issues[0].message });

    if (booking.status === 'Đã hủy') throw conflict(`Booking ${code} đã bị hủy, không thêm link được.`);
    const missing = [];
    if (booking.remainderStatus !== PAID) missing.push('khách chưa thanh toán phần còn lại 70%');
    if ((await editJobStatus(tx, code)) !== 'Hoàn thành') missing.push('việc Chỉnh ảnh chưa Hoàn thành');
    if (missing.length > 0) throw conflict(`Chưa thêm link được: ${missing.join(' và ')}.`);

    await setFinalLink(tx, code, parsed.data.url);
    return { booking: await getBooking(tx, code) };
  });
}

// ------------------------------------------------------------------ Nhận ảnh (R6)

/** POST /api/bookings/:code/receive — khách chủ booking. Thứ tự: 404 → 403 → 409. */
export async function receivePhotos(customer, code) {
  return transaction(async (tx) => {
    const booking = await lockBooking(tx, code, customer.id);
    if (!booking) {
      if (await bookingExists(tx, code)) throw forbidden('Bạn không có quyền nhận ảnh của booking này.');
      throw notFound(`Không tìm thấy booking ${code}.`);
    }
    if (booking.status === 'Hoàn thành') throw conflict(`Booking ${code} đã Hoàn thành.`);
    if (booking.status === 'Đã hủy') throw conflict(`Booking ${code} đã bị hủy.`);
    const missing = [];
    if (booking.remainderStatus !== PAID) missing.push('chưa thanh toán phần còn lại 70%');
    if (booking.finalLink === null) missing.push('studio chưa thêm link file hoàn thiện');
    if (missing.length > 0) throw conflict(`Chưa nhận ảnh được: ${missing.join(' và ')}.`);

    await setBookingStatus(tx, code, 'Hoàn thành');
    const current = await getBooking(tx, code);
    const conversation = await completeConversation(tx, current.conversationId);
    return {
      booking: current,
      conversation: {
        id: conversation.id,
        status: conversation.status,
        updatedAt: toStudioIso(conversation.updatedAt),
      },
    };
  });
}
