// MỘT error handler cho toàn app. Mọi lỗi ra ngoài đúng một dạng (docs/api/README.md mục 3):
// {"error": {"code", "message", "fields"}} — thêm "reasons", "suggestions" chỉ với 409 trùng lịch / ngoài giờ mở cửa.
// Không bao giờ trả stack trace.
import { ZodError } from 'zod';
import multer from 'multer';
import config from '../config.js';
import { AppError, MESSAGES } from '../errors.js';

function body(code, message, fields = {}, extra = {}) {
  const error = { code, message, fields };
  if (extra.reasons !== undefined) error.reasons = extra.reasons;
  if (extra.suggestions !== undefined) error.suggestions = extra.suggestions;
  return { error };
}

// Lỗi zod → fields theo đường dẫn ("email", "openingHours.weekday"); mỗi trường giữ thông báo đầu tiên.
// Lỗi ở gốc (body không phải object) không gắn vào trường nào.
export function zodFields(error) {
  const fields = {};
  for (const issue of error.issues) {
    if (!issue.path || issue.path.length === 0) continue;
    const key = issue.path.map(String).join('.');
    if (!(key in fields)) fields[key] = issue.message;
  }
  return fields;
}

function isZodError(err) {
  return err instanceof ZodError || (err?.name === 'ZodError' && Array.isArray(err.issues));
}

function maxUploadText() {
  const mb = config.uploadMaxBytes / (1024 * 1024);
  return Number.isInteger(mb) ? `${mb} MB` : `${config.uploadMaxBytes} byte`;
}

export function notFoundHandler(req, res) {
  res.status(404).json(body('NOT_FOUND', 'Không tìm thấy đường dẫn này.'));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    // Câu trả lời đã gửi một phần: chỉ còn cách đóng kết nối.
    req.socket?.destroy();
    return;
  }

  if (err instanceof AppError) {
    res.status(err.status).json(body(err.code, err.message, err.fields, err));
    return;
  }

  if (isZodError(err)) {
    res.status(400).json(body('VALIDATION', MESSAGES.VALIDATION, zodFields(err)));
    return;
  }

  // express.json: JSON hỏng, quá cỡ, bảng mã lạ… → 400 (README: "body không phải JSON", "vượt giới hạn").
  if (err?.type && typeof err.status === 'number' && err.status >= 400 && err.status < 500) {
    res.status(400).json(body('VALIDATION', MESSAGES.VALIDATION));
    return;
  }

  if (err instanceof multer.MulterError) {
    const field = err.field || 'file';
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json(body('TOO_LARGE', MESSAGES.TOO_LARGE, { [field]: `Ảnh tối đa ${maxUploadText()}.` }));
      return;
    }
    res.status(400).json(body('VALIDATION', MESSAGES.VALIDATION, { [field]: 'File tải lên không hợp lệ.' }));
    return;
  }

  // multipart hỏng (busboy) — lỗi của request, không phải của máy chủ.
  if (
    typeof err?.message === 'string' &&
    /^(Multipart|Unexpected end of form|Malformed part header)/.test(err.message)
  ) {
    res.status(400).json(body('VALIDATION', MESSAGES.VALIDATION, { file: 'File tải lên không hợp lệ.' }));
    return;
  }

  console.error('[error]', req.method, req.originalUrl.split('?')[0], err);
  res.status(500).json(body('SERVER', MESSAGES.SERVER));
}
