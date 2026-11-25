import { Link, useParams, useSearchParams } from 'react-router-dom'
import { BookingPayments, BookingSchedule } from '../components/BookingFacts.jsx'
import BookingStatus from '../components/BookingStatus.jsx'
import DataState from '../components/DataState.jsx'
import PayButton from '../components/PayButton.jsx'
import PaymentResult from '../components/PaymentResult.jsx'
import { useExtraNames } from '../conversation.js'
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
  const canPayDeposit = b.status === 'Chờ cọc 30%' && b.payments?.deposit?.status === 'Chưa thanh toán'

  return (
    <div className="booking-body">
      <section className="card booking-section" aria-labelledby="bkd-schedule">
        <h2 id="bkd-schedule">Lịch chụp</h2>
        <BookingSchedule b={b} extraNames={extraNames} />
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
        <BookingPayments b={b} />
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
