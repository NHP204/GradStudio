import { formatDate, formatPrice } from '../format.js'
import StatusTag from './StatusTag.jsx'

/** Gói, loại buổi chụp, dịch vụ thêm, ngày (06-bookings.md). Dùng chung cho màn khách (G7) và Admin (G10). */
export function BookingSchedule({ b, extraNames = {} }) {
  const extras = Array.isArray(b.extras) ? b.extras : []
  return (
    <>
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
            <span>Makeup · {b.makeup.staff?.name}</span>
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
    </>
  )
}

/** Giá, cọc 30%, còn lại 70% kèm trạng thái từng khoản, đã thu. */
export function BookingPayments({ b }) {
  return (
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
  )
}
