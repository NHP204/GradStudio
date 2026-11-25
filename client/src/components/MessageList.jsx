import { formatDate, formatDateTime, initialOf } from '../format.js'

/**
 * Tin nhắn của một hội thoại, cũ nhất trước (03-conversations.md).
 * - viewerId: id người đang xem → tin của mình ghi "Bạn".
 * - extraNames: { makeup: 'Makeup', … } lấy từ GET /api/catalogue; thiếu thì hiện id.
 */
export default function MessageList({ messages, viewerId, extraNames = {} }) {
  return (
    <ol className="messages">
      {messages.map((m) => {
        const mine = m.from?.id === viewerId
        const fromStudio = m.from?.role === 'admin'
        return (
          <li
            key={m.id}
            className={`message${mine ? ' message--mine' : ''}${fromStudio ? ' message--studio' : ''}`}
          >
            <p className="message__meta">
              <span className="message__avatar" aria-hidden="true">
                {initialOf(m.from?.name)}
              </span>
              <span className="message__from">
                {mine ? 'Bạn' : m.from?.name}
                {fromStudio && !mine && <span className="message__role"> · Studio</span>}
              </span>
              <time className="message__time" dateTime={m.sentAt}>
                {formatDateTime(m.sentAt)}
              </time>
            </p>
            {m.type === 'request' && m.request ? (
              <RequestCard request={m.request} extraNames={extraNames} />
            ) : (
              <div className="message__body">
                {m.type === 'proposal' && <p className="message__kind">Đề xuất giờ chụp</p>}
                <p className="message__text">{m.text}</p>
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function RequestCard({ request, extraNames }) {
  const extras = Array.isArray(request.extras) ? request.extras : []
  return (
    <div className="message__body request-card">
      <p className="message__kind">Yêu cầu đặt chụp</p>
      <dl className="request-card__list">
        <div>
          <dt>Loại buổi chụp</dt>
          <dd>{request.shootType}</dd>
        </div>
        <div>
          <dt>Gói</dt>
          <dd>{request.packageName}</dd>
        </div>
        <div>
          <dt>Ngày</dt>
          <dd>
            <time dateTime={request.date}>{formatDate(request.date)}</time>
          </dd>
        </div>
        <div>
          <dt>Giờ bắt đầu chụp</dt>
          <dd>{request.shootStart}</dd>
        </div>
        {request.makeupStart && (
          <div>
            <dt>Makeup bắt đầu</dt>
            <dd>{request.makeupStart}</dd>
          </div>
        )}
        <div>
          <dt>Dịch vụ thêm</dt>
          <dd>{extras.length ? extras.map((id) => extraNames[id] || id).join(', ') : 'Không'}</dd>
        </div>
        {request.note && (
          <div>
            <dt>Ghi chú</dt>
            <dd>{request.note}</dd>
          </div>
        )}
      </dl>
    </div>
  )
}
