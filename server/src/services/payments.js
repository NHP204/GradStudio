// Thanh toán qua VNPay sandbox (docs/api/07-payments.md; PO #7, #8; PO PA#4 C1, C2, C3, C11; rubric R4, R8).
// - Số tiền lấy từ booking (R3); vnp_TxnRef duy nhất toàn cục, tách khỏi PAY-n; hạn PAYMENT_TTL_MINUTES theo đồng hồ thật.
// - Kết quả chỉ được tin khi chữ ký đúng; kiểm theo thứ tự params → chữ ký → vnp_TmnCode → vnp_TxnRef → vnp_Amount.
// - Áp dụng kết quả trong MỘT transaction có khoá dòng lần thanh toán và booking: gửi lặp / song song chỉ áp dụng một lần,
//   lần sau trả đúng kết quả đã ghi.
// - Cọc thành công: kiểm lại người và phòng (không xét giờ mở cửa, C4) → giữ chỗ, hoặc bảo lưu cọc khi giờ đã bị chiếm.
import { z } from 'zod';
import config, { realNow } from '../config.js';
import { query, transaction, nextCounter } from '../db/pool.js';
import { bookingExists, getBooking, lockBooking, shootJobStatus } from '../db/bookings.js';
import {
  findCustomerPayment, getPaymentById, hasSelection, insertPayment, lockPaymentByTxnRef, markPaid, openPaymentOfKind,
  paymentExists, saveResult,
} from '../db/payments.js';
import { conflict, forbidden, notFound, validationError } from '../errors.js';
import { toStudioIso } from '../time.js';
import { lockScheduleDay } from '../db/schedule.js';
import { holdBooking } from './hold.js';
import { checkSlot } from './schedule.js';
import { checkSignature, fromVnpDate, paymentUrl, vnpayConfigured } from './vnpay.js';

const db = { query };

const PRICE_FIELDS = ['price', 'deposit', 'remainder', 'paid', 'amount'];
const KIND_NAMES = { deposit: 'cọc 30%', remainder: 'phần còn lại 70%' };
const ORDER_INFO = { deposit: 'Coc 30%', remainder: 'Thanh toan 70%' };
const PAID = 'Đã thanh toán';

export const MESSAGES = Object.freeze({
  notOwner: 'Bạn không có quyền thanh toán booking này.',
  expired: 'Lần thanh toán đã hết hạn, hãy tạo lần thanh toán mới.',
  failed: {
    deposit: 'Thanh toán không thành công, booking vẫn chờ cọc.',
    remainder: 'Thanh toán không thành công, booking vẫn chờ thanh toán 70%.',
  },
  held: 'Thanh toán thành công. Lịch chụp đã được giữ.',
  taken: 'Thanh toán thành công nhưng giờ này vừa có người đặt. Khoản cọc được bảo lưu, studio sẽ liên hệ đổi giờ cho bạn.',
  locked: 'Thanh toán thành công. Danh sách ảnh đã chọn được khoá.',
  cancelled: 'Thanh toán thành công nhưng booking đã hủy. Studio sẽ hoàn tiền cho bạn.',
  alreadyPaid: 'Thanh toán thành công. Khoản này đã được ghi nhận trước đó.',
});

const hhmm = (date) => toStudioIso(date).slice(11, 16);

/** Đối tượng payment (07-payments.md). Chờ thanh toán đã quá hạn đọc là Thất bại (C2). */
function paymentView(p, now = realNow()) {
  const expired = p.status === 'Chờ thanh toán' && p.expiresAt.getTime() <= now.getTime();
  return {
    id: p.id,
    bookingCode: p.bookingCode,
    kind: p.kind,
    amount: p.amount,
    status: expired ? 'Thất bại' : p.status,
    expiresAt: toStudioIso(p.expiresAt),
  };
}

const bookingSummary = (b) => ({ code: b.code, status: b.status, payments: b.payments });

// ------------------------------------------------------------------ tạo lần thanh toán

const KIND_MESSAGE = 'Chọn cọc 30% hoặc phần còn lại 70%.';
const createBody = z.object({ kind: z.enum(['deposit', 'remainder'], { error: KIND_MESSAGE }) });

function parseCreate(body) {
  const raw = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const fields = {};
  const parsed = createBody.safeParse(raw);
  if (!parsed.success) fields.kind = KIND_MESSAGE;
  for (const key of PRICE_FIELDS) {
    if (Object.hasOwn(raw, key)) fields[key] = 'Giá do hệ thống tính theo gói.';
  }
  if (Object.keys(fields).length > 0) throw validationError(fields);
  return parsed.data.kind;
}

/** 409 nếu khoản chưa trả được bây giờ (*Được tạo khi*, 07-payments.md). */
async function refuseIfNotPayable(tx, booking, kind) {
  const code = booking.code;
  if (booking.status === 'Đã hủy') throw conflict(`Booking ${code} đã bị hủy, không thanh toán được.`);
  if (booking.status === 'Hoàn thành') throw conflict(`Booking ${code} đã Hoàn thành, không thanh toán được.`);
  const status = kind === 'deposit' ? booking.depositStatus : booking.remainderStatus;
  if (status === PAID) throw conflict(`Khoản ${KIND_NAMES[kind]} của ${code} đã được thanh toán.`);

  if (kind === 'deposit') {
    if (booking.status !== 'Chờ cọc 30%') throw conflict(`Booking ${code} không còn chờ cọc.`);
    return;
  }
  // A1, C9: phần còn lại chỉ sau khi đã giữ chỗ, đã cọc, đã chụp xong và đã lưu ảnh chọn.
  if (booking.status !== 'Đã đặt lịch') {
    throw conflict('Chưa thanh toán được phần còn lại 70%: booking chưa Đã đặt lịch.');
  }
  const missing = [];
  if (booking.depositStatus !== PAID) missing.push('chưa trả cọc 30%');
  if ((await shootJobStatus(tx, code)) !== 'Hoàn thành') missing.push('buổi chụp chưa Hoàn thành');
  if (!(await hasSelection(tx, code))) missing.push('bạn chưa lưu danh sách ảnh chọn');
  if (missing.length > 0) throw conflict(`Chưa thanh toán được phần còn lại 70%: ${missing.join(', ')}.`);
}

/**
 * POST /api/bookings/:code/payments — chỉ khách chủ booking. Thứ tự: 404 → 403 (chủ) → 400 → 409.
 * @param {{id: string}} customer
 * @param {string} ipAddr địa chỉ IP của request (vnp_IpAddr)
 */
export async function createPayment(customer, code, body, ipAddr) {
  if (!vnpayConfigured()) throw new Error('Thiếu cấu hình VNPay (VNP_TMN_CODE, VNP_HASH_SECRET, VNP_URL, VNP_RETURN_URL).');
  return transaction(async (tx) => {
    const booking = await lockBooking(tx, code, customer.id);
    if (!booking) {
      if (await bookingExists(tx, code)) throw forbidden(MESSAGES.notOwner);
      throw notFound(`Không tìm thấy booking ${code}.`);
    }
    const kind = parseCreate(body);
    await refuseIfNotPayable(tx, booking, kind);

    const now = realNow();
    const open = await openPaymentOfKind(tx, code, kind, now);
    if (open) {
      throw conflict(`Bạn đang có một lần thanh toán đến ${hhmm(open.expiresAt)}. Hãy hoàn tất hoặc bấm Hủy trên trang VNPay.`);
    }

    const number = await nextCounter(tx, 'payment');
    const id = `PAY-${number}`;
    // Giây tròn: vnp_CreateDate / vnp_ExpireDate (yyyyMMddHHmmss) khớp đúng created_at / expires_at.
    const createdAt = new Date(Math.floor(now.getTime() / 1000) * 1000);
    const expiresAt = new Date(createdAt.getTime() + config.paymentTtlMinutes * 60 * 1000);
    const amount = kind === 'deposit' ? booking.deposit : booking.remainder;
    // Duy nhất toàn cục, kể cả sau khi seed lại (PAY-n lặp lại): id + thời gian thật theo ms.
    const txnRef = `${id}-${now.getTime()}`;
    await insertPayment(tx, { id, number, bookingCode: code, kind, amount, txnRef, createdAt, expiresAt });

    const redirectUrl = paymentUrl({
      txnRef, amount, orderInfo: `${ORDER_INFO[kind]} ${code}`, ipAddr, createdAt, expiresAt,
    });
    const payment = paymentView(await getPaymentById(tx, id), now);
    return { payment, redirectUrl };
  });
}

/** GET /api/payments/:id — chỉ khách chủ booking (quyền trong WHERE). */
export async function getPaymentFor(customer, id) {
  const payment = await findCustomerPayment(db, id, customer.id);
  if (payment) return paymentView(payment);
  if (await paymentExists(db, id)) throw forbidden('Bạn không có quyền xem lần thanh toán này.');
  throw notFound('Không tìm thấy lần thanh toán.');
}

// ------------------------------------------------------------------ kết quả từ VNPay

const returnBody = z.object({ params: z.record(z.string(), z.string()) });

/** Kiểm 1–3 (params, chữ ký, mã website) trước khi đọc bất kỳ giá trị nào của kết quả. */
function verifiedParams(body) {
  const parsed = returnBody.safeParse(body ?? {});
  if (!parsed.success) throw validationError({ params: 'Gửi toàn bộ tham số vnp_* VNPay trả về (object, giá trị là chuỗi).' });
  const { params } = parsed.data;
  const signature = checkSignature(params);
  if (signature === 'missing') throw validationError({ vnp_SecureHash: 'Thiếu chữ ký VNPay.' });
  if (signature === 'invalid') throw validationError({ vnp_SecureHash: 'Chữ ký VNPay không hợp lệ.' });
  if (params.vnp_TmnCode !== config.vnpay.tmnCode) throw validationError({ vnp_TmnCode: 'Mã website VNPay không đúng.' });
  return params;
}

/** Câu trả lời đã ghi của một lần thanh toán đã có kết quả (gửi lặp → đúng kết quả đó, không đổi gì). */
async function recordedResponse(tx, payment) {
  const booking = await getBooking(tx, payment.bookingCode);
  return {
    payment: paymentView(payment),
    booking: bookingSummary(booking),
    slotHeld: payment.resultSlotHeld,
    reason: payment.resultReason,
    message: payment.resultMessage,
  };
}

/** Cọc thành công cho booking Chờ cọc 30%: kiểm lại người và phòng (không giờ mở cửa) rồi giữ chỗ hoặc bảo lưu cọc. */
async function holdIfFree(tx, booking) {
  const current = await getBooking(tx, booking.code);
  await lockScheduleDay(tx, current.date);
  const slot = {
    date: current.date,
    shootStart: current.shoot.start,
    pkg: { durationMinutes: current.package.durationMinutes },
    photographer: current.shoot.staff,
    makeupArtist: current.makeup ? current.makeup.staff : null,
    room: current.shoot.room,
  };
  const check = await checkSlot(slot, {
    db: tx, ignoreBookingCode: booking.code, checkOpeningHours: false, withSuggestions: false,
  });
  if (check.clash) {
    return { slotHeld: false, reason: `Giờ này không còn trống: ${check.reasons.join(' ')}`, message: MESSAGES.taken };
  }
  await holdBooking(tx, booking.code, booking.editStaffId);
  return { slotHeld: true, reason: null, message: MESSAGES.held };
}

/**
 * POST /api/payments/vnpay-return — không cần token; chữ ký VNPay là bằng chứng.
 * Thứ tự: params → chữ ký → vnp_TmnCode → vnp_TxnRef (404) → vnp_Amount → đã có kết quả → vnp_PayDate → áp dụng.
 */
export async function applyVnpayReturn(body) {
  const params = verifiedParams(body);

  return transaction(async (tx) => {
    const payment = await lockPaymentByTxnRef(tx, params.vnp_TxnRef ?? '');
    if (!payment) throw notFound('Không tìm thấy lần thanh toán của kết quả này.');
    if (params.vnp_Amount !== String(payment.amount * 100)) {
      throw validationError({ vnp_Amount: 'Số tiền khác với lần thanh toán.' });
    }
    if (payment.resultAt !== null) return recordedResponse(tx, payment);

    const payDate = fromVnpDate(params.vnp_PayDate);
    if (!payDate) throw validationError({ vnp_PayDate: 'Thiếu hoặc sai thời điểm thanh toán (yyyyMMddHHmmss).' });

    const booking = await lockBooking(tx, payment.bookingCode);
    const success = params.vnp_ResponseCode === '00' && params.vnp_TransactionStatus === '00';
    const late = payDate.getTime() > payment.expiresAt.getTime();
    // C2: sau hạn chỉ ghi nhận khoản đã trừ tiền cho booking đã hủy; còn lại 409, không đổi gì.
    if (late && !(success && booking.status === 'Đã hủy')) {
      throw conflict(MESSAGES.expired);
    }

    let outcome;
    if (!success) {
      outcome = { slotHeld: booking.status === 'Đã đặt lịch', reason: null, message: MESSAGES.failed[payment.kind] };
    } else {
      const alreadyPaid = (payment.kind === 'deposit' ? booking.depositStatus : booking.remainderStatus) === PAID;
      if (!alreadyPaid) await markPaid(tx, booking.code, payment.kind);
      if (booking.status === 'Đã hủy') {
        outcome = { slotHeld: false, reason: null, message: MESSAGES.cancelled };
      } else if (alreadyPaid) {
        outcome = { slotHeld: booking.status === 'Đã đặt lịch', reason: null, message: MESSAGES.alreadyPaid };
      } else if (payment.kind === 'deposit' && booking.status === 'Chờ cọc 30%') {
        outcome = await holdIfFree(tx, booking);
      } else {
        outcome = { slotHeld: booking.status === 'Đã đặt lịch', reason: null, message: MESSAGES.locked };
      }
    }

    const now = realNow();
    await saveResult(tx, {
      id: payment.id,
      status: success ? 'Thành công' : 'Thất bại',
      responseCode: params.vnp_ResponseCode ?? null,
      transactionStatus: params.vnp_TransactionStatus ?? null,
      transactionNo: params.vnp_TransactionNo ?? null,
      payDate,
      now,
      ...outcome,
    });
    return recordedResponse(tx, await getPaymentById(tx, payment.id));
  });
}
