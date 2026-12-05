// Lỗi nghiệp vụ mang sẵn status, code và fields theo docs/api/README.md mục 3.
// Route và service ném các lỗi này; middleware/error.js là nơi DUY NHẤT biến chúng thành câu trả lời.

export const MESSAGES = Object.freeze({
  VALIDATION: 'Dữ liệu chưa hợp lệ.',
  UNAUTHENTICATED: 'Vui lòng đăng nhập.',
  FORBIDDEN: 'Bạn không có quyền thực hiện thao tác này.',
  NOT_FOUND: 'Không tìm thấy.',
  CONFLICT: 'Thao tác trái với trạng thái hiện tại.',
  TOO_LARGE: 'File quá lớn.',
  SERVER: 'Máy chủ gặp lỗi, vui lòng thử lại sau.',
});

const STATUS = Object.freeze({
  VALIDATION: 400,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_LARGE: 413,
  SERVER: 500,
});

export class AppError extends Error {
  /**
   * @param {keyof STATUS} code
   * @param {string} [message]
   * @param {{fields?: Record<string,string>, reasons?: string[], suggestions?: unknown[]}} [extra]
   */
  constructor(code, message, extra = {}) {
    super(message ?? MESSAGES[code]);
    if (!(code in STATUS)) throw new Error(`Mã lỗi không có trong hợp đồng: ${code}`);
    this.name = 'AppError';
    this.code = code;
    this.status = STATUS[code];
    this.fields = extra.fields ?? {};
    // reasons/suggestions chỉ có ở 409 trùng lịch hoặc ngoài giờ mở cửa (README mục 3).
    if (extra.reasons !== undefined) this.reasons = extra.reasons;
    if (extra.suggestions !== undefined) this.suggestions = extra.suggestions;
  }
}

export const validationError = (fields, message) => new AppError('VALIDATION', message, { fields });
export const unauthenticated = (message) => new AppError('UNAUTHENTICATED', message);
export const forbidden = (message) => new AppError('FORBIDDEN', message);
export const notFound = (message) => new AppError('NOT_FOUND', message);
export const conflict = (message, extra) => new AppError('CONFLICT', message, extra);
export const tooLarge = (fields, message) => new AppError('TOO_LARGE', message, { fields });
