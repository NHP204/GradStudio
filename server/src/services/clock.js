// Giờ trong ngày 'HH:MM' và ngày 'YYYY-MM-DD' — dùng chung cho hội thoại, lịch, đề xuất, booking.

export const HHMM = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

/** 'HH:MM' → số phút từ 00:00. */
export const minutes = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

/** số phút từ 00:00 → 'HH:MM'. */
export const toHhmm = (total) =>
  `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;

/** 'YYYY-MM-DD' và là ngày có thật trên lịch (không có 2026-02-30). */
export function isCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const DAY_NAMES = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/** Tên thứ của một ngày 'YYYY-MM-DD', ví dụ 'Thứ Bảy'. */
export const dayName = (date) => DAY_NAMES[new Date(`${date}T00:00:00Z`).getUTCDay()];

/** Thứ Bảy, Chủ nhật là cuối tuần (C4). */
export function isWeekend(date) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
}
