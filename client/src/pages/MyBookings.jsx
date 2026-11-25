import { Link, useSearchParams } from 'react-router-dom'
import DataState from '../components/DataState.jsx'
import BookingStatus from '../components/BookingStatus.jsx'
import { formatDate } from '../format.js'
import { BOOKING_STATUSES } from '../statuses.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G7 — Lịch chụp của tôi (trang chủ của khách). Một GET /api/bookings; lọc theo trạng thái trên dữ liệu đã tải
// (bộ lọc trong URL ?status=… để Back và mở thẳng giữ đúng bộ lọc).
const FILTER_LABEL = { 'Chờ cọc 30%': 'Chờ cọc' }

export default function MyBookings() {
  usePageTitle('Lịch chụp của tôi')
  const bookings = useApiData('/api/bookings')
  const [params] = useSearchParams()
  const requested = params.get('status')
  const filter = BOOKING_STATUSES.includes(requested) ? requested : null

  return (
    <section className="page" aria-labelledby="bk-title">
      <h1 id="bk-title">Lịch chụp của tôi</h1>
      <p className="page__lead">
        Các booking studio đã tạo cho bạn sau khi chốt giờ trong chat. Lịch chỉ được giữ khi bạn đặt cọc 30% thành công.
      </p>

      <nav className="filter" aria-label="Lọc theo trạng thái">
        <ul className="filter__list">
          {[null, ...BOOKING_STATUSES].map((status) => {
            const active = status === filter
            return (
              <li key={status ?? 'all'}>
                <Link
                  to={status ? `?status=${encodeURIComponent(status)}` : '.'}
                  className={`filter__link${active ? ' filter__link--active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {status ? FILTER_LABEL[status] || status : 'Tất cả'}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <DataState
        {...bookings}
        loadingMessage="Đang tải lịch chụp…"
        isEmpty={(d) => !d?.bookings?.length}
        emptyMessage={
          <>
            Bạn chưa có lịch chụp nào. <Link to="/chat">Chat với studio</Link>
          </>
        }
      >
        {(data) => <BookingList bookings={data.bookings} filter={filter} />}
      </DataState>
    </section>
  )
}

function BookingList({ bookings, filter }) {
  const shown = filter ? bookings.filter((b) => b.status === filter) : bookings
  return (
    <>
      <h2 className="visually-hidden">{filter ? `Booking ${filter}` : 'Tất cả booking'}</h2>
      {shown.length === 0 ? (
        <p className="state state--empty">Không có booking nào ở trạng thái {filter}.</p>
      ) : (
        <ul className="conv-list">
          {shown.map((b) => (
            <li key={b.code}>
              <Link to={`/bookings/${encodeURIComponent(b.code)}`} className="conv booking-item">
                <span className="conv__main">
                  <span className="conv__name">{b.code}</span>
                  <span>{b.package?.name}</span>
                  <span className="conv__last">
                    <time dateTime={b.date}>{formatDate(b.date)}</time>
                    {b.makeup ? ` · makeup ${b.makeup.start}` : ''}
                    {b.shoot ? ` · chụp ${b.shoot.start}–${b.shoot.end}` : ''}
                  </span>
                </span>
                <span className="conv__side">
                  <BookingStatus status={b.status} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
