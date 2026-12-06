import { formatPrice, timeOf } from '../format.js'
import { KIND_LABEL, usePendingPayment, useStartPayment } from '../payments.js'

/**
 * Nút tạo lần thanh toán cho một khoản (07-payments.md) → chuyển cả trang tới VNPay.
 * Nút khoá kèm lý do bằng chữ (aria-describedby) khi:
 * - reasons: điều kiện màn hình biết từ booking / bộ ảnh (booking chưa Đã đặt lịch, chưa lưu ảnh chọn…);
 * - đang có lần `Chờ thanh toán` còn hạn của khoản này (hiện giờ hết hạn, C2);
 * - máy chủ vừa trả 409 (câu của máy chủ, ví dụ việc chụp ảnh chưa Hoàn thành — A1).
 * amount là số tiền của khoản do máy chủ trả trong booking (không tự tính).
 */
export default function PayButton({ code, kind, amount, label, reasons = [] }) {
  const { pending, checking } = usePendingPayment(code, kind)
  const { start, starting, error, conflict } = useStartPayment(code)
  const reasonId = `pay-${kind}-reason`

  const all = [...reasons]
  if (pending) {
    all.push(
      `Bạn đang có một lần thanh toán ${pending.id} đến ${timeOf(pending.expiresAt)}. Hãy hoàn tất hoặc bấm Hủy trên trang VNPay; quá giờ đó bạn tạo được lần mới.`,
    )
  }
  if (conflict && !all.includes(conflict)) all.push(conflict)
  const blocked = all.length > 0

  return (
    <div className="pay">
      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}
      <button
        type="button"
        className="btn btn--primary"
        disabled={starting || checking || blocked}
        aria-describedby={blocked ? reasonId : undefined}
        onClick={() => start(kind)}
      >
        {starting
          ? 'Đang mở cổng thanh toán…'
          : label || `Thanh toán ${KIND_LABEL[kind].toLowerCase()} (${formatPrice(amount)})`}
      </button>
      {blocked && (
        <div className="form__reason" id={reasonId} aria-live="polite">
          {all.length === 1 ? (
            <p>{all[0]}</p>
          ) : (
            <ul>
              {all.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
