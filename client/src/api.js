// Helper gọi API duy nhất của app. Hợp đồng: docs/api/README.md.
// - Chỉ đường dẫn tương đối /api/... (vite proxy chuyển tới máy chủ).
// - Tự gắn Authorization: Bearer <token> khi đã đăng nhập (token do AuthContext đặt qua setApiToken).
// - Lỗi đọc theo dạng lỗi chung { error: { code, message, fields, reasons?, suggestions? } }.

export class ApiError extends Error {
  constructor({ status, code, message, fields = {}, reasons = [], suggestions = [] }) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
    this.reasons = reasons
    this.suggestions = suggestions
  }
}

let currentToken = null
let onUnauthenticated = null

/** AuthContext gọi hàm này mỗi khi token đổi (đăng nhập, khôi phục, đăng xuất). */
export function setApiToken(token) {
  currentToken = token || null
}

/** AuthContext đăng ký: một request có gửi token mà nhận 401 thì phiên đã hết. */
export function setUnauthenticatedHandler(handler) {
  onUnauthenticated = handler
}

const FALLBACK_MESSAGE = {
  0: 'Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.',
  401: 'Vui lòng đăng nhập.',
  403: 'Bạn không có quyền thực hiện thao tác này.',
  404: 'Không tìm thấy dữ liệu.',
}

/**
 * apiFetch('/api/auth/me')
 * apiFetch('/api/auth/login', { method: 'POST', body: { email, password }, auth: false })
 * body là object → gửi JSON; FormData → gửi nguyên (upload).
 * auth: false → không gửi token (đăng nhập): 401 của request đó không bị coi là hết phiên.
 * Trả về JSON của câu trả lời (null nếu không có body). Lỗi → ném ApiError.
 */
export function apiFetch(path, options = {}) {
  return request(path, options, 'json')
}

/**
 * Tải file cần token (ảnh xem trước: GET /api/bookings/:code/photos/:photoId/file, 10-photos.md) → Blob.
 * Cùng token, cùng xử lý 401 và dạng lỗi chung như apiFetch. options.signal để huỷ khi rời màn.
 */
export function apiFetchBlob(path, options = {}) {
  return request(path, options, 'blob')
}

async function request(path, options, as) {
  if (typeof path !== 'string' || !path.startsWith('/api/')) {
    throw new Error(`apiFetch chỉ nhận đường dẫn tương đối /api/..., nhận được: ${path}`)
  }

  const { body, headers: extraHeaders, auth = true, ...rest } = options
  const headers = { Accept: as === 'blob' ? '*/*' : 'application/json', ...extraHeaders }
  const sentToken = auth ? currentToken : null
  if (sentToken) headers.Authorization = `Bearer ${sentToken}`

  let payload = body
  if (body !== undefined && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(path, { ...rest, headers, body: payload })
  } catch (err) {
    if (err?.name === 'AbortError') throw err
    throw new ApiError({ status: 0, code: 'NETWORK', message: FALLBACK_MESSAGE[0] })
  }

  if (res.ok && as === 'blob') {
    try {
      return await res.blob()
    } catch (err) {
      if (err?.name === 'AbortError') throw err
      throw new ApiError({ status: 0, code: 'NETWORK', message: FALLBACK_MESSAGE[0] })
    }
  }

  let data = null
  const isJson = (res.headers.get('Content-Type') || '').includes('application/json')
  if (isJson) {
    try {
      data = await res.json()
    } catch {
      data = null
    }
  }

  if (res.ok) return data

  const e = data && typeof data.error === 'object' && data.error ? data.error : {}
  const error = new ApiError({
    status: res.status,
    code: typeof e.code === 'string' ? e.code : res.status >= 500 ? 'SERVER' : 'UNKNOWN',
    message:
      typeof e.message === 'string' && e.message
        ? e.message
        : FALLBACK_MESSAGE[res.status] || 'Máy chủ đang gặp lỗi. Hãy thử lại.',
    fields: e.fields && typeof e.fields === 'object' ? e.fields : {},
    reasons: Array.isArray(e.reasons) ? e.reasons : [],
    suggestions: Array.isArray(e.suggestions) ? e.suggestions : [],
  })

  // Token đã gửi không còn hợp lệ → AuthContext xoá phiên và ghi "hết phiên"; RequireRole đưa về /login kèm thông báo.
  // Không áp dụng cho request không mang token (đăng nhập), nên trang đăng nhập không bao giờ tự chuyển lặp.
  if (res.status === 401 && sentToken && sentToken === currentToken && onUnauthenticated) {
    onUnauthenticated()
  }
  throw error
}
