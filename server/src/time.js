// Định dạng thời điểm cho câu trả lời: ISO 8601 theo giờ studio (TP. Hồ Chí Minh, UTC+07:00, không đổi giờ mùa hè),
// ví dụ 2026-10-22T17:20:00+07:00 — đúng dạng các ví dụ trong docs/api/.
const STUDIO_OFFSET_MS = 7 * 60 * 60 * 1000;

/** @param {Date | null | undefined} value */
export function toStudioIso(value) {
  if (value === null || value === undefined) return null;
  const shifted = new Date(value.getTime() + STUDIO_OFFSET_MS);
  return `${shifted.toISOString().slice(0, 19)}+07:00`;
}
