import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import DataState from '../components/DataState.jsx'
import MessageForm from '../components/MessageForm.jsx'
import MessageList from '../components/MessageList.jsx'
import StatusTag from '../components/StatusTag.jsx'
import { useExtraNames, withSentMessage } from '../conversation.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G4 — Admin mở một hội thoại và trả lời. GET /api/conversations/:id, POST /api/conversations/:id/messages.
// Trạng thái chỉ đọc, tự chuyển theo câu trả lời của API (PO #4); không có ô đổi trạng thái.
export default function AdminConversation() {
  const { id } = useParams()
  const { user } = useAuth()
  const detail = useApiData(`/api/conversations/${encodeURIComponent(id)}`)
  const extraNames = useExtraNames()
  const conversation = detail.data?.conversation
  usePageTitle(conversation ? `Hội thoại với ${conversation.customer?.name}` : 'Hội thoại')

  // 403/404: thử lại không giúp gì, chỉ hiện thông báo và link về danh sách.
  const canRetry = !detail.error || ![403, 404].includes(detail.error.status)

  return (
    <section className="page chat-page" aria-labelledby="conv-detail-title">
      <p>
        <Link to="/admin/conversations" className="back-link">
          ← Tất cả hội thoại
        </Link>
      </p>
      <div className="chat-page__head">
        <h1 id="conv-detail-title">
          {conversation ? `Hội thoại với ${conversation.customer?.name}` : 'Hội thoại'}
        </h1>
        {conversation && (
          <p className="chat-page__status">
            Trạng thái: <StatusTag status={conversation.status} />
          </p>
        )}
      </div>
      {conversation && (
        <p className="page__lead">
          {conversation.customer?.note && <>{conversation.customer.note} · </>}
          {conversation.bookingId ? `Booking ${conversation.bookingId}` : 'Chưa có booking'}
          {' · '}Trạng thái tự chuyển: trả lời lần đầu thì sang Đang tư vấn.
        </p>
      )}

      <DataState
        {...detail}
        retry={canRetry ? detail.retry : undefined}
        loadingMessage="Đang tải hội thoại…"
      >
        {(data) => (
          <>
            <h2 className="visually-hidden">Tin nhắn</h2>
            {data.conversation.messages.length === 0 ? (
              <p className="state state--empty">Hội thoại chưa có tin nhắn nào.</p>
            ) : (
              <MessageList messages={data.conversation.messages} viewerId={user?.id} extraNames={extraNames} />
            )}
            <MessageForm
              conversationId={data.conversation.id}
              submitLabel="Gửi trả lời"
              onSent={(result) => detail.setData((d) => withSentMessage(d, result))}
            />
          </>
        )}
      </DataState>
    </section>
  )
}
