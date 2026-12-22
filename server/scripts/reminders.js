// npm run reminders — gửi email các nhắc lịch đến hạn (docs/api/08-reminders.md; R9, C12, C13).
// Transport SMTP từ cấu hình (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM); không đăng nhập khi SMTP_USER trống.
import nodemailer from 'nodemailer';
import config from '../src/config.js';
import { closePool } from '../src/db/pool.js';
import { sendDueReminders } from '../src/services/reminders.js';

const { host, port, user, pass, from } = config.smtp;
const transport = nodemailer.createTransport(
  {
    host,
    port,
    secure: port === 465,
    ...(user ? { auth: { user, pass: pass ?? '' } } : {}),
  },
  { from },
);

try {
  const { sent, failed } = await sendDueReminders({ transport });
  console.log(`reminders: đã gửi ${sent} thư, gửi lỗi ${failed}.`);
  process.exitCode = 0;
} catch (err) {
  console.error(`reminders: không chạy được — ${err.message}`);
  process.exitCode = 1;
} finally {
  transport.close();
  await closePool();
}
