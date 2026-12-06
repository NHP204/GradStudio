import { formatDate, windowText } from '../format.js'

// Trạng thái đề xuất, đúng chuỗi README mục 4 (Đề xuất giờ).
const TONE = {
  'Chờ khách trả lời': 'progress',
  'Đã đồng ý': 'done',
  'Đã từ chối': 'attention',
  'Đã thay thế': 'neutral',
}

/**
 * Thẻ đề xuất giờ (05-proposals.md): ngày, makeup (giờ, người), chụp (giờ, người, phòng), trạng thái bằng chữ.
 * Đề xuất "Đã thay thế" ghi rõ đã được thay bằng đề xuất mới, không trả lời được (B3).
 * children: chỗ cho nút trả lời của khách (màn của khách chỉ truyền vào cho đề xuất "Chờ khách trả lời").
 */
export default function ProposalCard({ proposal, text, extraNames = {}, children }) {
  const extras = Array.isArray(proposal.extras) ? proposal.extras : []
  return (
    <div className="message__body proposal-card">
      <p className="proposal-card__head">
        <span className="message__kind">Đề xuất giờ chụp</span>
        <span className={`status-tag status-tag--${TONE[proposal.status] || 'neutral'}`}>{proposal.status}</span>
      </p>
      {text && <p className="message__text">{text}</p>}
      <dl className="request-card__list">
        <div>
          <dt>Ngày</dt>
          <dd>
            <time dateTime={proposal.date}>{formatDate(proposal.date)}</time>
          </dd>
        </div>
        <div>
          <dt>Gói</dt>
          <dd>{proposal.packageName}</dd>
        </div>
        {proposal.makeup && (
          <div>
            <dt>Makeup</dt>
            <dd>{windowText(proposal.makeup)}</dd>
          </div>
        )}
        <div>
          <dt>Chụp</dt>
          <dd>{windowText(proposal.shoot)}</dd>
        </div>
        <div>
          <dt>Dịch vụ thêm</dt>
          <dd>{extras.length ? extras.map((id) => extraNames[id] || id).join(', ') : 'Không'}</dd>
        </div>
      </dl>
      {proposal.status === 'Đã thay thế' && (
        <p className="notice notice--muted">Đề xuất này đã được thay bằng đề xuất mới — không trả lời được nữa.</p>
      )}
      {children}
    </div>
  )
}
