// docs/api/10-photos.md — ảnh xem trước, file ảnh, chọn ảnh, link file hoàn thiện, Nhận ảnh.
// Thứ tự kiểm tra: 401 → 403 vai trò → 404 → 403 chủ / được giao → 413/400 → 409.
import { Router } from 'express';
import multer from 'multer';
import config from '../config.js';
import { requireAuth, requireRole, requireRoleWithMessage } from '../middleware/auth.js';
import {
  checkUploadAccess,
  galleryFor,
  photoFileFor,
  putFinalLink,
  receivePhotos,
  saveSelection,
  uploadPhoto,
} from '../services/photos.js';

const router = Router();

// Bộ nhớ, không ghi đĩa: byte đầu được kiểm trước khi service ghi file dưới tên máy chủ tạo.
// Quá UPLOAD_MAX_BYTES → multer dừng đọc, LIMIT_FILE_SIZE → 413 TOO_LARGE (middleware/error.js).
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.uploadMaxBytes, files: 1, fields: 5, parts: 6 },
});

router.post(
  '/bookings/:code/photos',
  requireAuth,
  requireRoleWithMessage(['staff'], 'Chỉ nhân viên được giao tải ảnh lên.'),
  async (req, res, next) => {
    await checkUploadAccess(req.user, req.params.code);
    next();
  },
  upload.single('file'),
  async (req, res) => {
    res.status(201).json(await uploadPhoto(req.user, req.params.code, req.file, req.body));
  },
);

router.get('/bookings/:code/photos', requireAuth, requireRole('customer', 'admin', 'staff'), async (req, res) => {
  res.json(await galleryFor(req.user, req.params.code));
});

router.get(
  '/bookings/:code/photos/:photoId/file',
  requireAuth,
  requireRole('customer', 'admin', 'staff'),
  async (req, res) => {
    const file = await photoFileFor(req.user, req.params.code, req.params.photoId);
    res.set('X-Content-Type-Options', 'nosniff');
    res.type(file.mime);
    res.sendFile(file.path);
  },
);

router.put(
  '/bookings/:code/selection',
  requireAuth,
  requireRoleWithMessage(['customer'], 'Chỉ khách chủ booking chọn ảnh.'),
  async (req, res) => {
    res.json(await saveSelection(req.user, req.params.code, req.body));
  },
);

router.put(
  '/bookings/:code/final-link',
  requireAuth,
  requireRoleWithMessage(['admin'], 'Chỉ Admin thêm link file ảnh hoàn thiện.'),
  async (req, res) => {
    res.json(await putFinalLink(req.params.code, req.body));
  },
);

router.post(
  '/bookings/:code/receive',
  requireAuth,
  requireRoleWithMessage(['customer'], 'Chỉ khách chủ booking nhận ảnh.'),
  async (req, res) => {
    res.json(await receivePhotos(req.user, req.params.code));
  },
);

export default router;
