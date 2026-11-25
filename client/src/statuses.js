// Tên trạng thái hội thoại đúng nguyên văn docs/api/README.md mục 4 (thứ tự của luồng).
export const CONVERSATION_STATUSES = ['Chưa trả lời', 'Đang tư vấn', 'Đã chốt lịch', 'Hoàn thành']

const TONE = {
  'Chưa trả lời': 'attention',
  'Đang tư vấn': 'progress',
  'Đã chốt lịch': 'done',
  'Hoàn thành': 'neutral',
}

/** Lớp màu phụ cho nhãn trạng thái; nhãn luôn có chữ, màu chỉ là phần thêm. */
export function statusTone(status) {
  return TONE[status] || 'neutral'
}
