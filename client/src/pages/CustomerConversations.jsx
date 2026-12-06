import { Link, useLocation } from 'react-router-dom'
import DataState from '../components/DataState.jsx'
import StatusTag from '../components/StatusTag.jsx'
import { formatDateTime } from '../format.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G3 — các hội thoại của khách (C6: một khách có thể có nhiều hội thoại, mỗi hội thoại tối đa một booking).
// GET /api/conversations (mới nhất trước, 03-conversations.md) → /chat/:id.
export default function CustomerConversations() {
  usePageTitle('Chat với studio')
  const list = useApiData('/api/conversations')
  const notice = useLocation().state?.notice

  return (
    <section className="page" aria-labelledby="convs-title">
      <h1 id="convs-title">Chat với studio</h1>
      <p className="page__lead">
        Mỗi buổi chụp có một hội thoại riêng. Hỏi nhanh thì nhắn ở trang dịch vụ; muốn đặt lịch thì gửi yêu cầu đặt chụp.
      </p>
      <ul className="cta">
        <li>
          <Link to="/" className="btn btn--primary">
            Nhắn studio từ trang dịch vụ
          </Link>
        </li>
        <li>
          <Link to="/booking-request" className="btn btn--outline">
            Gửi yêu cầu đặt chụp
          </Link>
        </li>
      </ul>
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <DataState
        {...list}
        loadingMessage="Đang tải hội thoại…"
        isEmpty={(d) => !d?.conversations?.length}
        emptyMessage="Bạn chưa có hội thoại nào. Nhắn studio ở trang dịch vụ hoặc gửi yêu cầu đặt chụp để bắt đầu."
      >
        {(data) => (
          <>
            <h2 className="visually-hidden">Hội thoại của bạn</h2>
            <ul className="conv-list">
              {data.conversations.map((c) => (
                <li key={c.id}>
                  <Link to={`/chat/${encodeURIComponent(c.id)}`} className="conv">
                    <span className="conv__main">
                      <span className="conv__name">
                        {c.bookingId ? `Booking ${c.bookingId}` : 'Chưa có booking'}
                      </span>
                      {c.lastMessage && <span className="conv__last">{c.lastMessage.text || 'Yêu cầu đặt chụp'}</span>}
                      <span className="conv__last">
                        <time dateTime={c.updatedAt}>{formatDateTime(c.updatedAt)}</time>
                      </span>
                    </span>
                    <span className="conv__side">
                      <StatusTag status={c.status} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </DataState>
    </section>
  )
}
