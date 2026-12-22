import { useRef, useState } from 'react'
import { apiFetch } from '../api.js'

/**
 * Khách trả lời đề xuất "Chờ khách trả lời" (G6): POST /api/proposals/:id/answer {answer}.
 * onAnswered(result) nhận câu trả lời 200 { proposal, message, conversation } để màn tự cập nhật.
 * onConflict(message): 409 — đề xuất đã được thay bằng đề xuất mới (B3); màn đọc lại hội thoại.
 */
export default function ProposalAnswer({ proposal, onAnswered, onConflict }) {
  const [pending, setPending] = useState(null) // 'accept' | 'decline' | null
  const [error, setError] = useState('')
  const pendingRef = useRef(false)

  async function answer(value) {
    if (pendingRef.current) return
    pendingRef.current = true
    setPending(value)
    setError('')
    try {
      const result = await apiFetch(`/api/proposals/${encodeURIComponent(proposal.id)}/answer`, {
        method: 'POST',
        body: { answer: value },
      })
      onAnswered?.(result)
    } catch (err) {
      if (err.status === 409 && onConflict) onConflict(err.message)
      else setError(err.fields?.answer || err.message || 'Không gửi được câu trả lời. Hãy thử lại.')
    } finally {
      pendingRef.current = false
      setPending(null)
    }
  }

  return (
    <div className="proposal-answer">
      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}
      <div className="form__actions">
        <button type="button" className="btn btn--primary" disabled={pending !== null} onClick={() => answer('accept')}>
          {pending === 'accept' ? 'Đang gửi…' : 'Đồng ý giờ này'}
        </button>
        <button
          type="button"
          className="btn btn--outline"
          disabled={pending !== null}
          onClick={() => answer('decline')}
        >
          {pending === 'decline' ? 'Đang gửi…' : 'Từ chối'}
        </button>
      </div>
      <p className="field__hint">Giờ chỉ được giữ sau khi bạn đặt cọc 30% cho booking.</p>
    </div>
  )
}
