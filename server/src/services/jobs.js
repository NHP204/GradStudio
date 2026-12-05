// Việc được giao cho nhân viên (docs/api/09-jobs.md; PO #2; PO PA#4 C8, C11).
// - Nhân viên chỉ thấy và chỉ sửa việc của mình: quyền nằm trong WHERE (staff_id = $n).
// - Ba trạng thái theo thứ tự nào cũng được (C8), trừ khoá: Makeup/Chụp ảnh khoá khi khách đã trả 70%; Chỉnh ảnh khoá khi
//   đã có link ảnh hoàn thiện; Chỉnh ảnh sang Đang làm/Hoàn thành chỉ khi khách đã lưu ảnh chọn và đã trả 70% (C11);
//   việc của booking đã hủy không sửa được.
// - Đổi trạng thái việc không đổi trạng thái booking (PO #2).
import { z } from 'zod';
import { query, transaction } from '../db/pool.js';
import { lockBooking } from '../db/bookings.js';
import { bookingCodeOfJob, getJob, listStaffJobs, lockStaffJob, setJobStatus } from '../db/jobs.js';
import { hasSelection } from '../db/payments.js';
import { realNow } from '../config.js';
import { conflict, forbidden, notFound, validationError } from '../errors.js';

const db = { query };
const PAID = 'Đã thanh toán';
const STATUS_MESSAGE = 'Chọn Chưa bắt đầu, Đang làm hoặc Hoàn thành.';
const statusBody = z.object({ status: z.enum(['Chưa bắt đầu', 'Đang làm', 'Hoàn thành'], { error: STATUS_MESSAGE }) });

/** GET /api/jobs — việc của nhân viên đang đăng nhập. */
export function jobsOf(staffId) {
  return listStaffJobs(db, staffId);
}

/** 409 nếu việc đang bị khoá cho trạng thái `next`. */
async function refuseIfLocked(tx, job, booking, next) {
  const code = booking.code;
  if (booking.status === 'Đã hủy') throw conflict(`Booking ${code} đã hủy, không cập nhật việc được.`);

  if (job.kind === 'Makeup' || job.kind === 'Chụp ảnh') {
    if (booking.remainderStatus === PAID) {
      throw conflict(`Khách đã thanh toán phần còn lại 70%, việc ${job.kind} của ${code} đã khoá.`);
    }
    return;
  }

  // Chỉnh ảnh.
  if (booking.finalLink !== null) throw conflict(`Đã có link ảnh hoàn thiện, việc Chỉnh ảnh của ${code} đã khoá.`);
  if (next === 'Chưa bắt đầu') return;
  const missing = [];
  if (!(await hasSelection(tx, code))) missing.push('khách chưa lưu ảnh chọn');
  if (booking.remainderStatus !== PAID) missing.push('chưa thanh toán phần còn lại 70%');
  if (missing.length > 0) throw conflict(`Chưa chỉnh ảnh được: ${missing.join(' và ')}.`);
}

/**
 * PATCH /api/jobs/:id — nhân viên được giao. Thứ tự: 404 → 403 (việc của người khác) → 400 → 409.
 * Khoá booking trước rồi việc (cùng thứ tự với thanh toán, đổi giờ) để không tắc nghẽn.
 * @param {{id: string}} staff
 */
export async function updateJobStatus(staff, id, body) {
  return transaction(async (tx) => {
    const bookingCode = await bookingCodeOfJob(tx, id);
    if (!bookingCode) throw notFound('Không tìm thấy việc.');
    const booking = await lockBooking(tx, bookingCode);
    const job = await lockStaffJob(tx, id, staff.id);
    if (!job) throw forbidden('Đây không phải việc được giao cho bạn.');

    const parsed = statusBody.safeParse(body ?? {});
    if (!parsed.success) throw validationError({ status: STATUS_MESSAGE });
    const next = parsed.data.status;

    await refuseIfLocked(tx, job, booking, next);
    await setJobStatus(tx, id, next, realNow());
    return { job: await getJob(tx, id), booking: { code: booking.code, status: booking.status } };
  });
}
