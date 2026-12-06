import { KIND_LABEL, failedPaymentText } from '../payments.js'
import { useApiData } from '../useApiData.js'
import DataState from './DataState.jsx'
import PayButton from './PayButton.jsx'

// Chỉ nói điều suy ra được từ API — lần thanh toán cọc Thành công mà booking vẫn Chờ cọc 30% —
// không nêu lý do cụ thể (PO #8; lý do có trong câu trả lời POST /api/payments/vnpay-return).
const NOT_HELD_TEXT = 'Đã nhận khoản cọc nhưng lịch chưa được giữ, booking vẫn Chờ cọc 30%. Studio sẽ liên hệ bạn.'

/**
 * Kết quả một lần thanh toán (?payment=<id>), trong vùng aria-live. Nguồn: GET /api/payments/:id + trạng thái booking.
 */
export default function PaymentResult({ paymentId, code, booking }) {
  const payment = useApiData(`/api/payments/${encodeURIComponent(paymentId)}`)

  return (
    <div className="payment-result" aria-live="polite">
      <DataState
        {...payment}
        retry={payment.error && [403, 404].includes(payment.error.status) ? undefined : payment.retry}
        loadingMessage="Đang kiểm tra kết quả thanh toán…"
      >
        {(data) => {
          const p = data.payment
          if (p.bookingCode !== code) {
            return <p className="form__error">Lần thanh toán {p.id} không thuộc booking {code}.</p>
          }
          if (p.status === 'Chờ thanh toán') {
            return (
              <div className="notice notice--muted">
                <p>Lần thanh toán {p.id} chưa có kết quả. Hãy hoàn tất hoặc bấm Hủy trên trang VNPay.</p>
              </div>
            )
          }
          if (p.status === 'Thất bại') {
            return (
              <div className="result result--failed">
                <p className="result__title">{failedPaymentText(p.kind)}</p>
                <PayButton code={code} kind={p.kind} amount={p.amount} label="Thử lại" />
              </div>
            )
          }
          // Thành công
          if (!booking) return null
          if (p.kind === 'deposit') {
            if (booking.status === 'Đã đặt lịch') {
              return (
                <div className="result result--ok">
                  <p className="result__title">Đặt cọc thành công — lịch đã được giữ.</p>
                </div>
              )
            }
            if (booking.status === 'Chờ cọc 30%') {
              return (
                <div className="result result--failed">
                  <p className="result__title">{NOT_HELD_TEXT}</p>
                </div>
              )
            }
          }
          if (p.kind === 'remainder') {
            return (
              <div className="result result--ok">
                <p className="result__title">Thanh toán 70% còn lại thành công — danh sách ảnh đã chọn được khóa.</p>
              </div>
            )
          }
          return (
            <div className="result result--ok">
              <p className="result__title">
                Thanh toán {KIND_LABEL[p.kind]?.toLowerCase()} thành công ({p.id}).
              </p>
            </div>
          )
        }}
      </DataState>
    </div>
  )
}
