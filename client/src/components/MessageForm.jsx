import { useId, useRef, useState } from 'react'
import { apiFetch } from '../api.js'

// Giới hạn theo docs/api/03-conversations.md, POST /api/conversations/:id/messages và POST /api/messages (text 1–1000).
const TEXT_MAX = 1000

function validate(text) {
  const t = text.trim()
  if (!t) return 'Vui lòng nhập tin nhắn (1–1000 ký tự).'
  if (t.length > TEXT_MAX) return `Tin nhắn tối đa ${TEXT_MAX} ký tự (hiện có ${t.length}).`
  return undefined
}

/**
 * Form gửi tin thường. onSent({ message, conversation }) nhận đúng câu trả lời 201 của API
 * để màn tự cập nhật (không tải lại).
 * - conversationId có → POST /api/conversations/:id/messages (tin trong hội thoại đang mở);
 * - không có → POST /api/messages (khách nhắn từ trang dịch vụ, không chọn hội thoại; máy chủ chọn hội thoại, A5/C6).
 * - lockedReason: khoá ô nhập kèm lý do (ví dụ hội thoại Hoàn thành); 409 của máy chủ vẫn hiện bằng câu của máy chủ.
 */
export default function MessageForm({
  conversationId,
  onSent,
  submitLabel = 'Gửi tin nhắn',
  label = 'Tin nhắn',
  lockedReason = '',
}) {
  const uid = useId()
  const inputId = `${uid}-text`
  const errorId = `${uid}-text-error`
  const hintId = `${uid}-text-hint`
  const lockedId = `${uid}-locked`

  const [text, setText] = useState('')
  const [error, setError] = useState()
  const [formError, setFormError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const [sentNotice, setSentNotice] = useState('')
  const pendingRef = useRef(false)
  const inputRef = useRef(null)

  function handleChange(event) {
    setText(event.target.value)
    setSentNotice('')
    if (submitted) setError(validate(event.target.value))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (pendingRef.current || lockedReason) return
    setSubmitted(true)
    setFormError('')
    setSentNotice('')

    const clientError = validate(text)
    setError(clientError)
    if (clientError) {
      inputRef.current?.focus()
      return
    }

    pendingRef.current = true
    setPending(true)
    try {
      const path = conversationId
        ? `/api/conversations/${encodeURIComponent(conversationId)}/messages`
        : '/api/messages'
      const result = await apiFetch(path, { method: 'POST', body: { text: text.trim() } })
      setText('')
      setSubmitted(false)
      setError(undefined)
      setSentNotice('Đã gửi tin nhắn.')
      onSent?.(result)
    } catch (err) {
      if (err.status === 400 && err.fields?.text) {
        setError(err.fields.text)
        inputRef.current?.focus()
      } else {
        setFormError(err.message || 'Không gửi được tin nhắn. Hãy thử lại.')
      }
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  const length = text.trim().length

  return (
    <form className="card form message-form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="form__error" role="alert">
          {formError}
        </p>
      )}
      <div className="field">
        <label className="field__label" htmlFor={inputId}>
          {label}
        </label>
        <textarea
          ref={inputRef}
          id={inputId}
          name="text"
          className="input textarea"
          rows={3}
          value={text}
          onChange={handleChange}
          disabled={Boolean(lockedReason)}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={[error && errorId, hintId, lockedReason && lockedId].filter(Boolean).join(' ')}
        />
        <p className="field__hint" id={hintId}>
          {length}/{TEXT_MAX} ký tự
        </p>
        {error && (
          <p className="field__error" id={errorId}>
            {error}
          </p>
        )}
      </div>
      <div className="form__actions">
        <button
          type="submit"
          className="btn btn--primary"
          disabled={pending || Boolean(lockedReason)}
          aria-describedby={lockedReason ? lockedId : undefined}
        >
          {pending ? 'Đang gửi…' : submitLabel}
        </button>
        {lockedReason && (
          <p className="form__reason" id={lockedId}>
            {lockedReason}
          </p>
        )}
        <p className="form__status" role="status">
          {sentNotice}
        </p>
      </div>
    </form>
  )
}
