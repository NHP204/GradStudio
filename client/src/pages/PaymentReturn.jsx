import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { apiFetch } from '../api.js'
import StatusTag from '../components/StatusTag.jsx'
import { formatPrice } from '../format.js'
import { KIND_LABEL } from '../payments.js'
import { usePageTitle } from '../usePageTitle.js'

// R8 — VNPay đưa trình duyệt về VNP_RETURN_URL = /thanh-toan/ket-qua?vnp_…=… (07-payments.md, *Luồng thanh toán*).
// Trang gửi TOÀN BỘ tham số vnp_* (giá trị chuỗi đã giải mã, đúng như trên query) lên POST /api/payments/vnpay-return
// {params} — không cần token: máy chủ chỉ tin chữ ký. Hiện `message` (và `reason`) của câu trả lời; không tự đọc
// vnp_ResponseCode hay vnp_Amount. Tải lại / gửi lại: máy chủ trả đúng kết quả đã ghi (200, không đổi gì).
// Route công khai: phiên đăng nhập có thể đã hết hạn khi khách ở trang VNPay.

function vnpParamsOf(search) {
  const params = {}
  for (const [key, value] of new URLSearchParams(search)) {
    if (key.startsWith('vnp_')) params[key] = value
  }
  return params
}

export default function PaymentReturn() {
  usePageTitle('Kết quả thanh toán')
  const { search } = useLocation()
  const params = useMemo(() => vnpParamsOf(search), [search])
  const hasParams = Object.keys(params).length > 0

  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState({ key: null, data: null, error: null })
  const startedRef = useRef(null)
  const key = `${search}#${attempt}`

  // Đúng một POST cho mỗi lần tải (StrictMode chạy effect hai lần cũng không gửi thêm).
  useEffect(() => {
    if (!hasParams || startedRef.current === key) return
    startedRef.current = key
    apiFetch('/api/payments/vnpay-return', { method: 'POST', body: { params }, auth: false }).then(
      (data) => {
        if (startedRef.current === key) setState({ key, data, error: null })
      },
      (error) => {
        if (startedRef.current === key) setState({ key, data: null, error })
      },
    )
  }, [hasParams, key, params])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const current = state.key === key ? state : { data: null, error: null }
  const loading = hasParams && !current.data && !current.error

  return (
    <section className="page page--narrow" aria-labelledby="pr-title">
      <h1 id="pr-title">Kết quả thanh toán</h1>
      <div aria-live="polite">
        {!hasParams ? (
          <Refused
            title="Không có kết quả thanh toán"
            text="Đường dẫn này không mang kết quả từ VNPay. Hãy mở booking để thanh toán."
          />
        ) : loading ? (
          <p className="state state--loading" role="status">
            <span className="state__spinner" aria-hidden="true" />
            Đang xác nhận kết quả với máy chủ…
          </p>
        ) : current.error ? (
          <ReturnError error={current.error} retry={retry} />
        ) : (
          <ReturnResult result={current.data} />
        )}
      </div>
    </section>
  )
}

function bookingLink(code, kind) {
  const base = `/bookings/${encodeURIComponent(code)}`
  return kind === 'remainder' ? `${base}/gallery` : base
}

function ReturnResult({ result }) {
  const p = result.payment
  const b = result.booking
  const ok = p.status === 'Thành công'
  // Cọc thành công nhưng giờ đã bị chiếm: khoản cọc được bảo lưu, booking vẫn Chờ cọc 30% (PO #8, C1).
  const notHeld = ok && p.kind === 'deposit' && !result.slotHeld && b.status === 'Chờ cọc 30%'
  const tone = ok && !notHeld ? 'result--ok' : 'result--failed'

  return (
    <div className="booking-body">
      <div className={`result ${tone}`}>
        <p className="result__title">{result.message}</p>
        {result.reason && <p>{result.reason}</p>}
        {notHeld && <p>Booking {b.code} vẫn Chờ cọc 30%. Bạn không phải thanh toán lại khi studio đổi giờ.</p>}
        {p.status === 'Thất bại' && <p>Bạn có thể thanh toán lại từ trang booking.</p>}
      </div>

      <dl className="request-card__list card">
        <div>
          <dt>Mã giao dịch</dt>
          <dd>{p.id}</dd>
        </div>
        <div>
          <dt>Booking</dt>
          <dd>{b.code}</dd>
        </div>
        <div>
          <dt>Khoản</dt>
          <dd>{KIND_LABEL[p.kind] || p.kind}</dd>
        </div>
        <div>
          <dt>Số tiền</dt>
          <dd>{formatPrice(p.amount)}</dd>
        </div>
        <div>
          <dt>Lần thanh toán</dt>
          <dd>
            <StatusTag status={p.status} />
          </dd>
        </div>
        <div>
          <dt>Trạng thái booking</dt>
          <dd>
            <StatusTag status={b.status} />
          </dd>
        </div>
      </dl>

      <p>
        <Link to={bookingLink(b.code, p.kind)} className="btn btn--primary">
          {p.kind === 'remainder' ? `Về ảnh của booking ${b.code}` : `Về booking ${b.code}`}
        </Link>
      </p>
    </div>
  )
}

/** Lỗi theo dạng chung (README mục 3); 400/404/409 là kết quả bị từ chối — gửi lại không giúp gì. */
function ReturnError({ error, retry }) {
  if (error.status === 409) {
    return <Refused title="Lần thanh toán đã hết hạn" text={error.message} />
  }
  if (error.status === 400 || error.status === 404) {
    const details = Object.values(error.fields || {}).filter((v) => typeof v === 'string')
    return (
      <Refused
        title="Không xác nhận được kết quả thanh toán"
        text={`${error.message} Kết quả này không được ghi nhận, booking không thay đổi.`}
        details={details}
      />
    )
  }
  return (
    <div className="state state--error" role="alert">
      <p>{error.message}</p>
      <button type="button" className="btn btn--primary" onClick={retry}>
        Thử lại
      </button>
    </div>
  )
}

function Refused({ title, text, details = [] }) {
  return (
    <div className="booking-body">
      <div className="result result--failed" role="alert">
        <p className="result__title">{title}</p>
        <p>{text}</p>
        {details.length > 0 && (
          <ul>
            {details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        )}
      </div>
      <p>
        <Link to="/bookings" className="btn btn--outline">
          Về lịch chụp của tôi
        </Link>
      </p>
    </div>
  )
}
