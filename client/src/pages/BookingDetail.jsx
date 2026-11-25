import { Link, useParams, useSearchParams } from 'react-router-dom'
import BookingStatus from '../components/BookingStatus.jsx'
import DataState from '../components/DataState.jsx'
import PayButton from '../components/PayButton.jsx'
import PaymentResult from '../components/PaymentResult.jsx'
import StatusTag from '../components/StatusTag.jsx'
import { useExtraNames } from '../conversation.js'
import { formatDate, formatPrice } from '../format.js'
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
        {(b.status === 'Đã đặt lịch' || b.status === 'Hoàn thành') && (
          <p>
            <Link to={`/bookings/${encodeURIComponent(b.code)}/gallery`} className="btn btn--outline">
              Xem và chọn ảnh
            </Link>
          </p>
        )}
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
