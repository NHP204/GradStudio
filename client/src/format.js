// Định dạng hiển thị dùng chung (tiền, thời lượng, ngày, chữ cái đầu).

const vnd = new Intl.NumberFormat('vi-VN')

/** 1800000 → "1.800.000đ"; unit "người" → "350.000đ/người". */
export function formatPrice(amount, unit) {
  const text = `${vnd.format(amount)}đ`
  return unit === 'người' ? `${text}/người` : text
}

/** 120 → "2 giờ", 90 → "1 giờ 30 phút", 45 → "45 phút". */
export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} phút`
  return m === 0 ? `${h} giờ` : `${h} giờ ${m} phút`
}

/** "2026-10-12" → "12/10/2026" (đọc thẳng chuỗi, không qua múi giờ). */
export function formatDate(isoDate) {
  const [y, mo, d] = String(isoDate).split('-')
  return d && mo && y ? `${d}/${mo}/${y}` : String(isoDate)
}

/** "Phạm Hoàng Anh" → "P" (thay ảnh đại diện). */
export function initialOf(name) {
  return String(name || '?').trim().charAt(0).toUpperCase() || '?'
}

/** "2026-10-22T17:20:00+07:00" → "17:20, 22/10/2026" (giờ của studio, đọc thẳng chuỗi, không đổi múi giờ). */
export function formatDateTime(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(iso))
  return m ? `${m[4]}:${m[5]}, ${m[3]}/${m[2]}/${m[1]}` : String(iso)
}
