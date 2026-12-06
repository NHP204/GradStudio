import { Link } from 'react-router-dom'
import DataState from '../components/DataState.jsx'
import StatusTag from '../components/StatusTag.jsx'
import { formatDateTime } from '../format.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G7 — nhắc lịch trong tài khoản khách: GET /api/reminders (08-reminders.md).
const CHANNEL_LABEL = { email: 'Email', account: 'Tài khoản' }

export default function Reminders() {
  usePageTitle('Nhắc lịch')
  const reminders = useApiData('/api/reminders')

  return (
    <section className="page" aria-labelledby="rm-title">
      <h1 id="rm-title">Nhắc lịch</h1>
      <p className="page__lead">Studio nhắc bạn trước mốc sớm nhất của mỗi buổi chụp đã đặt lịch.</p>
      <DataState
        {...reminders}
        loadingMessage="Đang tải nhắc lịch…"
        isEmpty={(d) => !d?.reminders?.length}
        emptyMessage="Chưa có nhắc lịch nào. Nhắc lịch được tạo khi booking sang Đã đặt lịch (đặt cọc thành công)."
      >
        {(data) => (
          <ul className="conv-list">
            {data.reminders.map((r) => (
              <li key={r.id} className="card reminder">
                <p className="reminder__head">
                  <Link to={`/bookings/${encodeURIComponent(r.bookingCode)}`} className="reminder__code">
                    Booking {r.bookingCode}
                  </Link>
                </p>
                <dl className="request-card__list">
                  <div>
                    <dt>Mốc</dt>
                    <dd>{r.milestone}</dd>
                  </div>
                  <div>
                    <dt>Gửi lúc</dt>
                    <dd>
                      <time dateTime={r.sendAt}>{formatDateTime(r.sendAt)}</time>
                    </dd>
                  </div>
                  <div>
                    <dt>Kênh</dt>
                    <dd>{(r.channels || []).map((c) => CHANNEL_LABEL[c] || c).join(', ')}</dd>
                  </div>
                  <div>
                    <dt>Trạng thái email</dt>
                    <dd>
                      <StatusTag status={r.emailStatus} />
                    </dd>
                  </div>
                </dl>
                {r.emailStatus === 'Gửi lỗi' && (
                  // C13: gửi email không thành công — nhắc vẫn hiện trong tài khoản, không tự gửi lại.
                  <p className="field__hint">Email nhắc lịch chưa gửi được; bạn vẫn xem được nhắc lịch này tại đây.</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </DataState>
    </section>
  )
}
