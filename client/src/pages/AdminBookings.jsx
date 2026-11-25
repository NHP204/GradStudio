import { Link, useSearchParams } from 'react-router-dom'
import DataState from '../components/DataState.jsx'
import StatusTag from '../components/StatusTag.jsx'
import { formatDate, formatPrice } from '../format.js'
import { BOOKING_STATUSES } from '../statuses.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G10 — Admin xem mọi booking kèm trạng thái thanh toán: một GET /api/bookings (06-bookings.md).
// Lọc theo trạng thái trên dữ liệu đã tải (bộ lọc trong URL ?status=… để Back và mở thẳng giữ đúng bộ lọc).
export default function AdminBookings() {
  usePageTitle('Booking')
  const bookings = useApiData('/api/bookings')
  const [params] = useSearchParams()
  const requested = params.get('status')
  const filter = BOOKING_STATUSES.includes(requested) ? requested : null

  return (
    <section className="page" aria-labelledby="ab-title">
      <h1 id="ab-title">Booking</h1>
      <p className="page__lead">Mọi booking của studio kèm trạng thái cọc 30% và phần còn lại 70%.</p>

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
                  {status ?? 'Tất cả'}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <DataState
        {...bookings}
        loadingMessage="Đang tải booking…"
        isEmpty={(d) => !d?.bookings?.length}
        emptyMessage="Chưa có booking nào."
      >
        {(data) => <BookingTable bookings={data.bookings} filter={filter} />}
      </DataState>
    </section>
  )
}

function BookingTable({ bookings, filter }) {
  const shown = filter ? bookings.filter((b) => b.status === filter) : bookings
  if (shown.length === 0) return <p className="state state--empty">Không có booking nào ở trạng thái {filter}.</p>
  return (
    <div className="table-scroll" role="region" aria-labelledby="ab-caption" tabIndex={0}>
      <table className="schedule-table booking-table">
        <caption id="ab-caption">
          {filter ? `Booking ${filter}` : 'Tất cả booking'} ({shown.length})
        </caption>
        <thead>
          <tr>
            <th scope="col">Mã</th>
            <th scope="col">Khách</th>
            <th scope="col">Gói</th>
            <th scope="col">Ngày</th>
            <th scope="col">Trạng thái</th>
            <th scope="col">Cọc 30%</th>
            <th scope="col">Còn lại 70%</th>
            <th scope="col">Đã thu</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((b) => (
            <tr key={b.code}>
              <th scope="row">
                <Link to={`/admin/bookings/${encodeURIComponent(b.code)}`} className="table-link">
                  {b.code}
                </Link>
              </th>
              <td>{b.customer?.name}</td>
              <td>{b.package?.name}</td>
              <td>
                <time dateTime={b.date}>{formatDate(b.date)}</time>
              </td>
              <td>
                <StatusTag status={b.status} />
              </td>
              <td>
                {formatPrice(b.deposit)}
                <br />
                <StatusTag status={b.payments?.deposit?.status} />
              </td>
              <td>
                {formatPrice(b.remainder)}
                <br />
                <StatusTag status={b.payments?.remainder?.status} />
              </td>
              <td>{formatPrice(b.paid)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
