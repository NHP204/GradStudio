import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiFetch } from '../api.js'
import DataState from '../components/DataState.jsx'
import StatusTag from '../components/StatusTag.jsx'
import { formatPrice } from '../format.js'
import { KIND_LABEL } from '../payments.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// Cổng thanh toán THỬ (07-payments.md). Đây là redirectUrl của PA#3; ở PA#4 cổng thật thay route này.
// GET /api/payments/:id → hai nút → POST /api/payments/:id/result {outcome} → quay về /bookings/:code?payment=<id> (cọc)
// hoặc /bookings/:code/gallery?payment=<id> (phần còn lại 70%)
// như một cổng thật redirect về (kết quả POST đi kèm qua location.state).
export default function TestPayment() {
  const { id } = useParams()
  usePageTitle('Cổng thanh toán thử nghiệm')
  const payment = useApiData(`/api/payments/${encodeURIComponent(id)}`)
  const notFoundOrForbidden = payment.error && [403, 404].includes(payment.error.status)

  return (
    <section className="page page--narrow" aria-labelledby="tp-title">
      <h1 id="tp-title">Cổng thanh toán thử nghiệm</h1>
      <p className="test-banner">Cổng thanh toán thử nghiệm — không trừ tiền thật.</p>

      <DataState
        {...payment}
        retry={notFoundOrForbidden ? undefined : payment.retry}
        loadingMessage="Đang mở giao dịch…"
      >
        {(data) => <Gateway payment={data.payment} />}
      </DataState>
      {notFoundOrForbidden && (
        <p>
          <Link to="/bookings" className="btn btn--outline">
            Về lịch chụp của tôi
          </Link>
        </p>
      )}
    </section>
  )
}

function Gateway({ payment }) {
  const navigate = useNavigate()
  const [pending, setPending] = useState(null) // 'success' | 'failed' | null
  const [error, setError] = useState('')
  const pendingRef = useRef(false)
  const bookingUrl = `/bookings/${encodeURIComponent(payment.bookingCode)}`
  // Như cổng thật trả về đúng trang của cửa hàng theo loại khoản: cọc → booking, phần còn lại 70% → gallery.
  const returnUrl = payment.kind === 'remainder' ? `${bookingUrl}/gallery` : bookingUrl
  const resultUrl = `${returnUrl}?payment=${encodeURIComponent(payment.id)}`

  async function send(outcome) {
    if (pendingRef.current) return
    pendingRef.current = true
    setPending(outcome)
    setError('')
    try {
      const res = await apiFetch(`/api/payments/${encodeURIComponent(payment.id)}/result`, {
        method: 'POST',
        body: { outcome },
      })
      // Như cổng thật: chuyển về trang của cửa hàng; trang đó đọc kết quả bằng GET /api/payments/:id.
      navigate(resultUrl, { replace: true, state: { paymentResult: res } })
    } catch (err) {
      setError(err.message || 'Không gửi được kết quả. Hãy thử lại.')
      pendingRef.current = false
      setPending(null)
    }
  }

  const done = payment.status !== 'Chờ thanh toán'

  return (
    <div className="card form">
      <dl className="request-card__list">
        <div>
          <dt>Mã giao dịch</dt>
          <dd>{payment.id}</dd>
        </div>
        <div>
          <dt>Booking</dt>
          <dd>{payment.bookingCode}</dd>
        </div>
        <div>
          <dt>Khoản</dt>
          <dd>{KIND_LABEL[payment.kind] || payment.kind}</dd>
        </div>
        <div>
          <dt>Số tiền</dt>
          <dd>{formatPrice(payment.amount)}</dd>
        </div>
        <div>
          <dt>Trạng thái</dt>
          <dd>
            <StatusTag status={payment.status} />
          </dd>
        </div>
      </dl>

      {error && (
        <div className="form__error" role="alert">
          <p>{error}</p>
          <p>
            <Link to={resultUrl}>Về booking {payment.bookingCode}</Link>
          </p>
        </div>
      )}

      {done ? (
        <div className="notice notice--muted">
          <p>
            Giao dịch {payment.id} đã có kết quả: {payment.status}. Muốn thanh toán lại, hãy tạo lần thanh toán mới từ
            booking.
          </p>
          <p>
            <Link to={resultUrl} className="btn btn--outline">
              Về booking {payment.bookingCode}
            </Link>
          </p>
        </div>
      ) : (
        <>
          <p>Chọn kết quả để thử luồng thanh toán:</p>
          <div className="form__actions">
            <button type="button" className="btn btn--primary" disabled={pending !== null} onClick={() => send('success')}>
              {pending === 'success' ? 'Đang gửi…' : 'Thanh toán thành công'}
            </button>
            <button type="button" className="btn btn--outline" disabled={pending !== null} onClick={() => send('failed')}>
              {pending === 'failed' ? 'Đang gửi…' : 'Thanh toán thất bại'}
            </button>
          </div>
          <p>
            <Link to={returnUrl}>Hủy, quay lại booking {payment.bookingCode}</Link>
          </p>
        </>
      )}
    </div>
  )
}
