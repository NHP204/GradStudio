import { useCallback, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { apiFetch } from '../api.js'
import { useAuth } from '../auth/useAuth.js'
import DataState from '../components/DataState.jsx'
import MessageForm from '../components/MessageForm.jsx'
import MessageList from '../components/MessageList.jsx'
import ProposalAnswer from '../components/ProposalAnswer.jsx'
import StatusTag from '../components/StatusTag.jsx'
import { useExtraNames, withProposalAnswer, withSentMessage } from '../conversation.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G3, G6 — khách mở một hội thoại: GET /api/conversations/:id → POST /api/conversations/:id/messages;
// đề xuất "Chờ khách trả lời" (đề xuất mới nhất, B3) có nút Đồng ý / Từ chối → POST /api/proposals/:id/answer.
// Hội thoại Hoàn thành không nhận tin của khách (A5, 03-conversations.md: 409) → ô nhập khoá kèm lý do.
export default function CustomerChat() {
  const { id } = useParams()
  const { user } = useAuth()
  const location = useLocation()
  const notice = location.state?.notice
  const path = `/api/conversations/${encodeURIComponent(id)}`
  const detail = useApiData(path)
  const { setData } = detail
  const extraNames = useExtraNames()
  const [answerNotice, setAnswerNotice] = useState('')
  usePageTitle('Chat với studio')

  // Đọc lại hội thoại mà không về trạng thái đang tải (ví dụ đề xuất vừa bị thay khi khách đang xem).
  const refresh = useCallback(() => {
    apiFetch(path).then(
      (d) => setData(d),
      () => {},
    )
  }, [path, setData])

  const conversation = detail.data?.conversation
  const canRetry = !detail.error || ![403, 404].includes(detail.error.status)

  return (
    <section className="page chat-page" aria-labelledby="chat-title">
      <p>
        <Link to="/chat" className="back-link">
          ← Tất cả hội thoại
        </Link>
      </p>
      <div className="chat-page__head">
        <h1 id="chat-title">Chat với studio</h1>
        {conversation && (
          <p className="chat-page__status">
            Trạng thái: <StatusTag status={conversation.status} />
          </p>
        )}
      </div>
      {conversation?.bookingId && (
        <p>
          Hội thoại của booking{' '}
          <Link to={`/bookings/${encodeURIComponent(conversation.bookingId)}`}>{conversation.bookingId}</Link>.
        </p>
      )}

      {notice && (
        <p className="notice" role="status">
          {notice}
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
              <MessageList
                messages={data.conversation.messages}
                viewerId={user?.id}
                extraNames={extraNames}
                proposalActions={(proposal) =>
                  proposal.status === 'Chờ khách trả lời' ? (
                    <ProposalAnswer
                      proposal={proposal}
                      onAnswered={(result) => {
                        setAnswerNotice('')
                        detail.setData((d) => withProposalAnswer(d, result))
                      }}
                      onConflict={(message) => {
                        // 409: đề xuất đã được thay (B3) → đọc lại để thấy "Đã thay thế" và đề xuất mới.
                        setAnswerNotice(message)
                        refresh()
                      }}
                    />
                  ) : null
                }
              />
            )}
            {answerNotice && (
              <p className="form__error" role="alert">
                {answerNotice}
              </p>
            )}
            <MessageForm
              conversationId={data.conversation.id}
              lockedReason={
                data.conversation.status === 'Hoàn thành' ? (
                  <>
                    Hội thoại đã hoàn thành — không nhắn tiếp được. Tin mới gửi từ{' '}
                    <Link to="/">trang dịch vụ</Link> sẽ vào hội thoại khác hoặc mở hội thoại mới.
                  </>
                ) : (
                  ''
                )
              }
              onSent={(result) => detail.setData((d) => withSentMessage(d, result))}
            />
          </>
        )}
      </DataState>
    </section>
  )
}
