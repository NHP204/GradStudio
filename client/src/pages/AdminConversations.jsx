import { Link, useSearchParams } from 'react-router-dom'
import DataState from '../components/DataState.jsx'
import StatusTag from '../components/StatusTag.jsx'
import { formatDateTime, initialOf } from '../format.js'
import { CONVERSATION_STATUSES } from '../statuses.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G4 — Admin xem mọi hội thoại. Một GET /api/conversations; lọc theo trạng thái trên dữ liệu đã tải
// (bộ lọc nằm trong URL ?status=… để Back và mở thẳng giữ đúng bộ lọc).
export default function AdminConversations() {
  usePageTitle('Hội thoại')
  const conversations = useApiData('/api/conversations')
  const [params] = useSearchParams()
  const requested = params.get('status')
  const filter = CONVERSATION_STATUSES.includes(requested) ? requested : null

  return (
    <section className="page" aria-labelledby="conv-title">
      <h1 id="conv-title">Hội thoại</h1>
      <p className="page__lead">
        Tin của khách và yêu cầu đặt chụp. Trạng thái tự chuyển: Admin trả lời lần đầu thì sang Đang tư vấn.
      </p>

      <nav className="filter" aria-label="Lọc theo trạng thái">
        <ul className="filter__list">
          {[null, ...CONVERSATION_STATUSES].map((status) => {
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
        {...conversations}
        loadingMessage="Đang tải hội thoại…"
        isEmpty={(d) => !d?.conversations?.length}
        emptyMessage="Chưa có hội thoại nào."
      >
        {(data) => <ConversationList conversations={data.conversations} filter={filter} />}
      </DataState>
    </section>
  )
}

function ConversationList({ conversations, filter }) {
  const shown = filter ? conversations.filter((c) => c.status === filter) : conversations
  return (
    <>
      <h2 className="visually-hidden">{filter ? `Hội thoại ${filter}` : 'Tất cả hội thoại'}</h2>
      {shown.length === 0 ? (
        <p className="state state--empty">Không có hội thoại nào ở trạng thái {filter}.</p>
      ) : (
        <ul className="conv-list">
          {shown.map((c) => (
            <li key={c.id}>
              <Link to={`/admin/conversations/${encodeURIComponent(c.id)}`} className="conv">
                <span className="conv__avatar" aria-hidden="true">
                  {initialOf(c.customer?.name)}
                </span>
                <span className="conv__main">
                  <span className="conv__name">
                    {c.customer?.name}
                    {c.customer?.note && <span className="conv__note"> · {c.customer.note}</span>}
                  </span>
                  <span className="conv__last">
                    {c.lastMessage?.from?.role === 'admin' ? 'Studio: ' : ''}
                    {c.lastMessage?.type === 'request'
                      ? 'Đã gửi yêu cầu đặt chụp'
                      : c.lastMessage?.text}
                  </span>
                </span>
                <span className="conv__side">
                  <StatusTag status={c.status} />
                  <time className="conv__time" dateTime={c.updatedAt}>
                    {formatDateTime(c.updatedAt)}
                  </time>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
