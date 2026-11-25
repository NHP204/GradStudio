import { Link, useLocation } from 'react-router-dom'
import { KIND_LABEL, failedPaymentText } from '../payments.js'
import { useApiData } from '../useApiData.js'
import DataState from './DataState.jsx'
import PayButton from './PayButton.jsx'

// Mở thẳng / tab mới (không có kết quả POST trong location.state): chỉ nói điều suy ra được từ API —
// lần thanh toán cọc Thành công mà booking vẫn Chờ cọc 30% — không nêu lý do cụ thể (PO #8).
const NOT_HELD_TEXT = 'Đã nhận khoản cọc nhưng lịch chưa được giữ, booking vẫn Chờ cọc 30%. Studio sẽ liên hệ bạn.'

/**
 * Kết quả quay về từ cổng thanh toán, trong vùng aria-live. Nguồn: GET /api/payments/:id + trạng thái booking.
 * Lý do cụ thể khi cọc thành công mà giờ đã bị chiếm (PO #8) chỉ có trong câu trả lời POST /api/payments/:id/result
 * → trang cổng chuyển nó qua location.state (còn sau reload cùng tab); không có thì hiện câu chung NOT_HELD_TEXT.
 */
export default function PaymentResult({ paymentId, code, booking }) {
  const location = useLocation()
  const payment = useApiData(`/api/payments/${encodeURIComponent(paymentId)}`)
  const fromGateway = location.state?.paymentResult
  const posted = fromGateway?.payment?.id === paymentId ? fromGateway : null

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
                <p>Lần thanh toán {p.id} chưa có kết quả.</p>
                <p>
                  <Link to={`/test-payment/${encodeURIComponent(p.id)}`}>Tiếp tục thanh toán {p.id}</Link>
                </p>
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
                  {posted?.reason ? (
                    <>
                      <p className="result__title">{posted.reason}</p>
                      <p>Đã nhận khoản cọc, booking vẫn Chờ cọc 30%. Studio sẽ liên hệ bạn.</p>
                    </>
                  ) : (
                    <p className="result__title">{NOT_HELD_TEXT}</p>
                  )}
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
