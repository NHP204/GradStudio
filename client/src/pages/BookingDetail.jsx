import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import BookingStatus from '../components/BookingStatus.jsx'
import DataState from '../components/DataState.jsx'
import StatusTag from '../components/StatusTag.jsx'
import { useExtraNames } from '../conversation.js'
import { formatDate, formatPrice } from '../format.js'
import { KIND_LABEL, failedPaymentText, useStartPayment } from '../payments.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G7 — khách xem một booking: GET /api/bookings/:code; thanh toán cọc → POST /api/bookings/:code/payments → redirectUrl.
// Quay về từ cổng: /bookings/:code?payment=<id> → GET /api/payments/:id để hiện kết quả (mở thẳng / reload vẫn đúng).
export default function BookingDetail() {
  const { code } = useParams()
  const [params] = useSearchParams()
  const paymentId = params.get('payment')
  usePageTitle(`Booking ${code}`)

  const booking = useApiData(`/api/bookings/${encodeURIComponent(code)}`)
  const extraNames = useExtraNames()
  const canRetry = !booking.error || ![403, 404].includes(booking.error.status)

  return (
    <section className="page booking-page" aria-labelledby="bkd-title">
      <p>
        <Link to="/bookings" className="back-link">
          ← Lịch chụp của tôi
        </Link>
      </p>
      <div className="chat-page__head">
        <h1 id="bkd-title">Booking {code}</h1>
        {booking.data?.booking && (
          <p className="chat-page__status">
            <BookingStatus status={booking.data.booking.status} />
          </p>
        )}
      </div>

      {paymentId && <PaymentResult paymentId={paymentId} code={code} booking={booking.data?.booking} />}

      <DataState {...booking} retry={canRetry ? booking.retry : undefined} loadingMessage="Đang tải booking…">
        {(data) => <BookingBody b={data.booking} extraNames={extraNames} />}
      </DataState>
    </section>
  )
}

function BookingBody({ b, extraNames }) {
  const extras = Array.isArray(b.extras) ? b.extras : []
  const canPayDeposit = b.status === 'Chờ cọc 30%' && b.payments?.deposit?.status === 'Chưa thanh toán'

  return (
    <div className="booking-body">
      <section className="card booking-section" aria-labelledby="bkd-schedule">
        <h2 id="bkd-schedule">Lịch chụp</h2>
        <dl className="request-card__list">
          <div>
            <dt>Gói</dt>
            <dd>{b.package?.name}</dd>
          </div>
          <div>
            <dt>Loại buổi chụp</dt>
            <dd>{b.shootType}</dd>
          </div>
          <div>
            <dt>Dịch vụ thêm</dt>
            <dd>{extras.length ? extras.map((id) => extraNames[id] || id).join(', ') : 'Không'}</dd>
          </div>
          <div>
            <dt>Ngày</dt>
            <dd>
              <time dateTime={b.date}>{formatDate(b.date)}</time>
            </dd>
          </div>
        </dl>
        <h3>Các mốc trong ngày</h3>
        <ol className="timeline">
          {b.makeup && (
            <li className="timeline__item">
              <span className="timeline__time">
                {b.makeup.start}–{b.makeup.end}
              </span>
              <span>
                Makeup · {b.makeup.staff?.name}
              </span>
            </li>
          )}
          {b.shoot && (
            <li className="timeline__item">
              <span className="timeline__time">
                {b.shoot.start}–{b.shoot.end}
              </span>
              <span>
                Chụp ảnh · {b.shoot.staff?.name} · {b.shoot.room?.name}
              </span>
            </li>
          )}
        </ol>
      </section>

      <section className="card booking-section" aria-labelledby="bkd-pay">
        <h2 id="bkd-pay">Thanh toán</h2>
        <dl className="request-card__list pay-list">
          <div>
            <dt>Giá</dt>
            <dd>{formatPrice(b.price)}</dd>
          </div>
          <div>
            <dt>Cọc 30%</dt>
            <dd>
              {formatPrice(b.deposit)} <StatusTag status={b.payments?.deposit?.status} />
            </dd>
          </div>
          <div>
            <dt>Còn lại 70%</dt>
            <dd>
              {formatPrice(b.remainder)} <StatusTag status={b.payments?.remainder?.status} />
            </dd>
          </div>
          <div>
            <dt>Đã thu</dt>
            <dd>{formatPrice(b.paid)}</dd>
          </div>
        </dl>
        {b.status === 'Đã hủy' && (
          <p className="notice notice--muted">Booking đã hủy. Việc hoàn cọc do studio liên hệ trực tiếp.</p>
        )}
        {canPayDeposit && <PayButton code={b.code} kind="deposit" amount={b.deposit} />}
        {b.status === 'Chờ cọc 30%' && !canPayDeposit && (
          <p className="field__hint">Khoản cọc đã được ghi nhận; studio sẽ liên hệ bạn về lịch chụp.</p>
        )}
      </section>

      <section className="card booking-section" aria-labelledby="bkd-change">
        <h2 id="bkd-change">Hủy hoặc đổi lịch</h2>
        <p>
          Muốn hủy hoặc đổi lịch, hãy nhắn studio. <Link to="/chat">Chat với studio</Link>
        </p>
      </section>
    </div>
  )
}

function PayButton({ code, kind, amount, label }) {
  const { start, pending, error } = useStartPayment(code)
  return (
    <div className="pay">
      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}
      <button type="button" className="btn btn--primary" disabled={pending} onClick={() => start(kind)}>
        {pending ? 'Đang mở cổng thanh toán…' : label || `Thanh toán ${KIND_LABEL[kind].toLowerCase()} (${formatPrice(amount)})`}
      </button>
    </div>
  )
}

// Mở thẳng / tab mới (không có kết quả POST trong location.state): chỉ nói điều suy ra được từ API —
// lần thanh toán cọc Thành công mà booking vẫn Chờ cọc 30% — không nêu lý do cụ thể (PO #8).
const NOT_HELD_TEXT = 'Đã nhận khoản cọc nhưng lịch chưa được giữ, booking vẫn Chờ cọc 30%. Studio sẽ liên hệ bạn.'

/**
 * Kết quả quay về từ cổng thanh toán, trong vùng aria-live. Nguồn: GET /api/payments/:id + trạng thái booking.
 * Lý do cụ thể khi cọc thành công mà giờ đã bị chiếm (PO #8) chỉ có trong câu trả lời POST /api/payments/:id/result
 * → trang cổng chuyển nó qua location.state (còn sau reload cùng tab); không có thì hiện câu chung NOT_HELD_TEXT.
 */
function PaymentResult({ paymentId, code, booking }) {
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
