// Cài đặt hệ thống — một dòng của bảng settings (docs/api/11-admin.md). Dữ liệu của request luôn là $1, $2….

function toSettings(row) {
  return {
    openingHours: {
      weekday: { open: row.weekday_open, close: row.weekday_close },
      weekend: { open: row.weekend_open, close: row.weekend_close },
    },
    reminderHoursBefore: row.reminder_hours_before,
  };
}

export async function getSettings(db) {
  const { rows } = await db.query(
    'SELECT weekday_open, weekday_close, weekend_open, weekend_close, reminder_hours_before FROM settings',
    [],
  );
  return toSettings(rows[0]);
}

/** Lưu đủ cài đặt; booking và nhắc lịch đã có không bị đụng tới (C4, C13). */
export async function saveSettings(db, s) {
  const { rows } = await db.query(
    `UPDATE settings
        SET weekday_open = $1, weekday_close = $2, weekend_open = $3, weekend_close = $4, reminder_hours_before = $5
      RETURNING weekday_open, weekday_close, weekend_open, weekend_close, reminder_hours_before`,
    [
      s.openingHours.weekday.open,
      s.openingHours.weekday.close,
      s.openingHours.weekend.open,
      s.openingHours.weekend.close,
      s.reminderHoursBefore,
    ],
  );
  return toSettings(rows[0]);
}
