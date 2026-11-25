import { formatPrice } from '../format.js'
import { KIND_LABEL, useStartPayment } from '../payments.js'

/** Nút tạo lần thanh toán cho một khoản (07-payments.md) → chuyển tới redirectUrl. Lỗi 409/400 hiện bằng chữ. */
export default function PayButton({ code, kind, amount, label, disabled = false, describedBy }) {
  const { start, pending, error } = useStartPayment(code)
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
        disabled={pending || disabled}
        aria-describedby={describedBy}
        onClick={() => start(kind)}
      >
        {pending
          ? 'Đang mở cổng thanh toán…'
          : label || `Thanh toán ${KIND_LABEL[kind].toLowerCase()} (${formatPrice(amount)})`}
      </button>
    </div>
  )
}
