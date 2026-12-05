// Kiểm body bằng zod trước khi route dùng. Lỗi zod đi tới error handler → 400 VALIDATION + fields.
// Body thiếu (không gửi JSON) được coi là {} để báo từng trường bắt buộc.
// Trường lạ bị zod bỏ đi (z.object mặc định), không bao giờ tới CSDL.

/** @param {import('zod').ZodType} schema */
export function validateBody(schema) {
  return (req, res, next) => {
    req.body = schema.parse(req.body ?? {});
    next();
  };
}
