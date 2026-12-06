// Tên trạng thái đúng nguyên văn docs/api/README.md mục 4 (thứ tự của luồng).
export const CONVERSATION_STATUSES = ['Chưa trả lời', 'Đang tư vấn', 'Đã chốt lịch', 'Hoàn thành']

export const BOOKING_STATUSES = ['Chờ cọc 30%', 'Đã đặt lịch', 'Hoàn thành', 'Đã hủy']

export const JOB_STATUSES = ['Chưa bắt đầu', 'Đang làm', 'Hoàn thành']

const TONE = {
  // hội thoại
  'Chưa trả lời': 'attention',
  'Đang tư vấn': 'progress',
  'Đã chốt lịch': 'done',
  'Hoàn thành': 'neutral',
  // booking
  'Chờ cọc 30%': 'progress',
  'Đã đặt lịch': 'done',
  'Đã hủy': 'attention',
  // việc được giao
  'Chưa bắt đầu': 'neutral',
  'Đang làm': 'progress',
  // khoản thanh toán, lần thanh toán
  'Chưa thanh toán': 'progress',
  'Đã thanh toán': 'done',
  'Chờ thanh toán': 'progress',
  'Thành công': 'done',
  'Thất bại': 'attention',
  // email nhắc lịch
  'Đã lên lịch': 'progress',
  'Đã gửi': 'done',
  'Gửi lỗi': 'attention',
}

/** Lớp màu phụ cho nhãn trạng thái; nhãn luôn có chữ, màu chỉ là phần thêm. */
export function statusTone(status) {
  return TONE[status] || 'neutral'
}
