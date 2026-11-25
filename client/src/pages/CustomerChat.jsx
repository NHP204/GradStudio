import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import DataState from '../components/DataState.jsx'
import MessageForm from '../components/MessageForm.jsx'
import MessageList from '../components/MessageList.jsx'
import ProposalAnswer from '../components/ProposalAnswer.jsx'
import StatusTag from '../components/StatusTag.jsx'
import { useExtraNames, withProposalAnswer, withSentMessage } from '../conversation.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

const EMPTY_TEXT = 'Chưa có tin nhắn nào. Hãy hỏi studio về gói bạn quan tâm.'

// G3, G6 — khách chat với studio. GET /api/conversations (0 hoặc 1 hội thoại của khách)
// → GET /api/conversations/:id → POST /api/conversations/:id/messages;
// đề xuất "Chờ khách trả lời" có nút Đồng ý / Từ chối → POST /api/proposals/:id/answer.
export default function CustomerChat() {
  usePageTitle('Chat với studio')
  const { user } = useAuth()
  const location = useLocation()
  const notice = location.state?.notice

  const list = useApiData('/api/conversations')
  const conversationId = list.data?.conversations?.[0]?.id ?? null
  const detail = useApiData(conversationId ? `/api/conversations/${encodeURIComponent(conversationId)}` : null)
  const extraNames = useExtraNames()

  const conversation = detail.data?.conversation
  const loading = list.loading || (conversationId != null && detail.loading)
  const error = list.error || detail.error
  const retry = list.error ? list.retry : detail.retry
  const noConversation = !list.loading && !list.error && !conversationId

  return (
    <section className="page chat-page" aria-labelledby="chat-title">
      <div className="chat-page__head">
        <h1 id="chat-title">Chat với studio</h1>
        {conversation && (
          <p className="chat-page__status">
            Trạng thái: <StatusTag status={conversation.status} />
          </p>
        )}
      </div>
      <p className="page__lead">
        Hỏi về gói, ngày giờ còn trống, makeup hay thuê áo. Muốn đặt lịch cụ thể, hãy gửi yêu cầu đặt chụp.
      </p>
      <p>
        <Link to="/booking-request" className="btn btn--outline">
          Gửi yêu cầu đặt chụp
        </Link>
      </p>

      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}

      {noConversation ? (
        <div className="state state--empty">
          <p>{EMPTY_TEXT}</p>
          <p>Hội thoại với studio bắt đầu khi bạn gửi yêu cầu đặt chụp đầu tiên.</p>
        </div>
      ) : (
        <DataState
          data={detail.data}
          loading={loading}
          error={error}
          retry={retry}
          loadingMessage="Đang tải hội thoại…"
        >
          {(data) => (
            <>
              <h2 className="visually-hidden">Tin nhắn</h2>
              {data.conversation.messages.length === 0 ? (
                <p className="state state--empty">{EMPTY_TEXT}</p>
              ) : (
                <MessageList
                  messages={data.conversation.messages}
                  viewerId={user?.id}
                  extraNames={extraNames}
                  proposalActions={(proposal) =>
                    proposal.status === 'Chờ khách trả lời' ? (
                      <ProposalAnswer
                        proposal={proposal}
                        onAnswered={(result) => detail.setData((d) => withProposalAnswer(d, result))}
                      />
                    ) : null
                  }
                />
              )}
              <MessageForm
                conversationId={data.conversation.id}
                onSent={(result) => detail.setData((d) => withSentMessage(d, result))}
              />
            </>
          )}
        </DataState>
      )}
    </section>
  )
}
