import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiFetch } from '../api.js'
import { BookingPayments, BookingSchedule } from '../components/BookingFacts.jsx'
import DataState from '../components/DataState.jsx'
import StatusTag from '../components/StatusTag.jsx'
import { useExtraNames } from '../conversation.js'
import { formatDate, formatPrice, isRealDate, windowText } from '../format.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G10 — Admin quản lý một booking: GET /api/bookings/:code; đổi lịch PATCH /api/bookings/:code (PO #5);
// hủy POST /api/bookings/:code/cancel (PO #3); link file PUT /api/bookings/:code/final-link (10-photos.md).
export default function AdminBookingDetail() {
  const { code } = useParams()
  usePageTitle(`Booking ${code}`)
  const booking = useApiData(`/api/bookings/${encodeURIComponent(code)}`)
  const extraNames = useExtraNames()
  const canRetry = !booking.error || ![403, 404].includes(booking.error.status)
  const b = booking.data?.booking
  const update = (nb) => booking.setData({ booking: nb })

  return (
    <section className="page booking-page" aria-labelledby="abd-title">
      <p>
        <Link to="/admin/bookings" className="back-link">
          ← Tất cả booking
        </Link>
      </p>
      <div className="chat-page__head">
        <h1 id="abd-title">Booking {code}</h1>
        {b && (
          <p className="chat-page__status">
            <StatusTag status={b.status} />
          </p>
        )}
      </div>

      <DataState {...booking} retry={canRetry ? booking.retry : undefined} loadingMessage="Đang tải booking…">
        {(data) => (
          <div className="booking-body">
            <section className="card booking-section" aria-labelledby="abd-info">
              <h2 id="abd-info">Lịch chụp</h2>
              <p>
                Khách: <strong>{data.booking.customer?.name}</strong>
                {data.booking.conversationId && (
                  <>
                    {' · '}
                    <Link to={`/admin/conversations/${encodeURIComponent(data.booking.conversationId)}`}>
                      Mở hội thoại
                    </Link>
                  </>
                )}
              </p>
              <BookingSchedule b={data.booking} extraNames={extraNames} />
            </section>

            <section className="card booking-section" aria-labelledby="abd-pay">
              <h2 id="abd-pay">Thanh toán</h2>
              <BookingPayments b={data.booking} />
              {data.booking.status === 'Đã hủy' && (
                <p className="notice notice--muted">Hoàn cọc (nếu có) studio tự xử lý ngoài hệ thống.</p>
              )}
            </section>

            <Reschedule b={data.booking} onSaved={update} />
            <FinalLink b={data.booking} onSaved={update} />
            <Cancel b={data.booking} onCancelled={update} />
          </div>
        )}
      </DataState>
    </section>
  )
}

const TIME_RE = /^([01]\d|2[0-3]):(00|30)$/

function Reschedule({ b, onSaved }) {
  const [values, setValues] = useState({ date: b.date, shootStart: b.shoot?.start || '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [clash, setClash] = useState(null) // { message, reasons, suggestions }
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  // 409 không kèm reasons (việc chụp đã bắt đầu — C7; khách đang thanh toán, đến HH:MM — C3): booking không có
  // trường nào cho hai điều kiện này, nên nút khoá theo câu của máy chủ (tải lại trang để thử lại).
  const [serverLock, setServerLock] = useState('')
  const pendingRef = useRef(false)

  // 06-bookings.md PATCH: chỉ khi Chờ cọc 30% / Đã đặt lịch.
  const statusLock =
    b.status === 'Hoàn thành' || b.status === 'Đã hủy' ? `Booking ${b.status} — không đổi lịch được.` : ''
  const lockReason = statusLock || serverLock
  const locked = Boolean(lockReason)
  // Cọc đã nhận nhưng giờ đã bị chiếm (C1): đổi giờ hợp lệ → Đã đặt lịch bằng khoản cọc bảo lưu.
  const heldDeposit = b.status === 'Chờ cọc 30%' && b.payments?.deposit?.status === 'Đã thanh toán'

  function validate(v) {
    const e = {}
    if (!v.date) e.date = 'Vui lòng chọn ngày.'
    else if (!isRealDate(v.date)) e.date = 'Ngày không hợp lệ.'
    if (!v.shootStart) e.shootStart = 'Vui lòng chọn giờ bắt đầu chụp.'
    else if (!TIME_RE.test(v.shootStart)) e.shootStart = 'Giờ dạng HH:MM, phút là 00 hoặc 30.'
    return e
  }

  function change(name, value) {
    const next = { ...values, [name]: value }
    setValues(next)
    setNotice('')
    if (Object.keys(errors).length) setErrors(validate(next))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (pendingRef.current || locked) return
    setFormError('')
    setNotice('')
    setClash(null)
    const e = validate(values)
    setErrors(e)
    const first = ['date', 'shootStart'].find((f) => e[f])
    if (first) {
      document.getElementById(`rs-${first}`)?.focus()
      return
    }
    pendingRef.current = true
    setPending(true)
    try {
      const res = await apiFetch(`/api/bookings/${encodeURIComponent(b.code)}`, {
        method: 'PATCH',
        body: { date: values.date, shootStart: values.shootStart },
      })
      onSaved(res.booking)
      setNotice(
        `Đã đổi lịch sang ${res.booking.shoot.start} ngày ${formatDate(res.booking.date)}. Trạng thái booking giữ nguyên: ${res.booking.status}.`,
      )
    } catch (err) {
      if (err.status === 400 && (err.fields?.date || err.fields?.shootStart)) {
        setErrors({ date: err.fields.date, shootStart: err.fields.shootStart })
        document.getElementById(err.fields.date ? 'rs-date' : 'rs-shootStart')?.focus()
      } else if (err.status === 409 && err.reasons?.length) {
        setClash({ message: err.message, reasons: err.reasons, suggestions: err.suggestions || [] })
      } else if (err.status === 409) {
        setServerLock(err.message)
      } else {
        setFormError(err.message || 'Không đổi lịch được. Hãy thử lại.')
      }
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  function described(name, hint) {
    const ids = [errors[name] && `rs-${name}-error`, hint && `rs-${name}-hint`].filter(Boolean)
    return ids.length ? ids.join(' ') : undefined
  }

  return (
    <section className="card booking-section" aria-labelledby="abd-rs">
      <h2 id="abd-rs">Đổi lịch</h2>
      <p className="field__hint">
        Không cần khách đồng ý lại; hệ thống kiểm tra giờ mở cửa và trùng người, phòng ở giờ mới. Người, phòng, gói giữ
        nguyên. Không đổi được khi buổi chụp đã bắt đầu hoặc khách đang thanh toán.
      </p>
      {heldDeposit && (
        <p className="notice notice--muted">
          Khách đã trả cọc nhưng giờ cũ đã bị chiếm. Đổi sang giờ còn trống thì booking sang Đã đặt lịch bằng khoản cọc
          đã nhận, khách không trả lại.
        </p>
      )}
      <form className="form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="form__error" role="alert">
            {formError}
          </p>
        )}
        <fieldset className="fieldset-plain" disabled={locked} aria-describedby={locked ? 'rs-locked' : undefined}>
          <legend className="visually-hidden">Ngày và giờ mới</legend>
          <div className="form__grid">
            <div className="field">
              <label className="field__label" htmlFor="rs-date">
                Ngày
              </label>
              <input
                id="rs-date"
                type="date"
                className="input"
                value={values.date}
                onChange={(e) => change('date', e.target.value)}
                aria-invalid={errors.date ? 'true' : undefined}
                aria-describedby={described('date')}
              />
              {errors.date && (
                <p className="field__error" id="rs-date-error">
                  {errors.date}
                </p>
              )}
            </div>
            <div className="field">
              <label className="field__label" htmlFor="rs-shootStart">
                Giờ bắt đầu chụp
              </label>
              <input
                id="rs-shootStart"
                type="time"
                step="1800"
                className="input"
                value={values.shootStart}
                onChange={(e) => change('shootStart', e.target.value)}
                aria-invalid={errors.shootStart ? 'true' : undefined}
                aria-describedby={described('shootStart', true)}
              />
              <p className="field__hint" id="rs-shootStart-hint">
                Phút 00 hoặc 30; cả lịch (gồm makeup) phải trong giờ mở cửa.
              </p>
              {errors.shootStart && (
                <p className="field__error" id="rs-shootStart-error">
                  {errors.shootStart}
                </p>
              )}
            </div>
          </div>
          <div className="form__actions">
            <button type="submit" className="btn btn--primary" disabled={pending || locked}>
              {pending ? 'Đang đổi lịch…' : 'Đổi lịch'}
            </button>
          </div>
        </fieldset>
        {locked && (
          <p className="form__reason" id="rs-locked">
            {lockReason}
          </p>
        )}
      </form>

      <div aria-live="polite" className="check-result">
        {notice && <p className="notice">{notice}</p>}
        {clash && (
          <div className="card check-result__box check-result__box--clash">
            <h3>Không đổi được giờ</h3>
            <p>{clash.message}</p>
            <p className="check-result__label">Lý do:</p>
            <ul className="reasons">
              {clash.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p className="check-result__label">
              Giờ trống gợi ý (cùng ngày, cùng người và phòng) — bấm để điền lại giờ:
            </p>
            {clash.suggestions.length === 0 ? (
              <p>Không còn giờ trống cùng người và phòng trong ngày này.</p>
            ) : (
              <ul className="suggestions">
                {clash.suggestions.map((s) => (
                  <li key={s.shootStart} className="suggestion">
                    <p>
                      <strong>{s.shootStart}</strong>
                      {s.makeup && <> — makeup {windowText(s.makeup)}</>}
                      {'; '}chụp {windowText(s.shoot)}
                    </p>
                    <button
                      type="button"
                      className="btn btn--outline"
                      onClick={() => {
                        change('shootStart', s.shootStart)
                        document.getElementById('rs-shootStart')?.focus()
                      }}
                    >
                      Dùng giờ này
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

const URL_MAX = 500

function validateUrl(value) {
  const v = value.trim()
  if (!v) return 'Vui lòng nhập link.'
  if (!v.startsWith('https://')) return 'Link phải bắt đầu bằng https://'
  if (v.length > URL_MAX) return `Link tối đa ${URL_MAX} ký tự.`
  try {
    new URL(v)
  } catch {
    return 'Link không hợp lệ.'
  }
  return undefined
}

function FinalLink({ b, onSaved }) {
  const [url, setUrl] = useState(b.finalLink || '')
  const [error, setError] = useState()
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)
  // 10-photos.md, C11: thêm link khi khách đã trả đủ và việc Chỉnh ảnh Hoàn thành (booking không có trạng thái việc →
  // máy chủ trả 409 kèm câu lý do, hiện ở khung lỗi). Booking Đã hủy → 409.
  const lockReason =
    b.status === 'Đã hủy'
      ? 'Booking đã hủy — không thêm link được.'
      : b.payments?.remainder?.status !== 'Đã thanh toán'
        ? 'Khách chưa thanh toán 70% còn lại — chỉ thêm link khi đã trả đủ và việc Chỉnh ảnh Hoàn thành.'
        : ''
  const locked = Boolean(lockReason)

  async function handleSubmit(event) {
    event.preventDefault()
    if (pendingRef.current || locked) return
    setSubmitted(true)
    setFormError('')
    setNotice('')
    const e = validateUrl(url)
    setError(e)
    if (e) {
      document.getElementById('fl-url')?.focus()
      return
    }
    pendingRef.current = true
    setPending(true)
    try {
      const res = await apiFetch(`/api/bookings/${encodeURIComponent(b.code)}/final-link`, {
        method: 'PUT',
        body: { url: url.trim() },
      })
      onSaved(res.booking)
      setNotice('Đã lưu link file ảnh hoàn thiện.')
      setSubmitted(false)
    } catch (err) {
      if (err.status === 400 && err.fields?.url) {
        setError(err.fields.url)
        document.getElementById('fl-url')?.focus()
      } else {
        setFormError(err.message || 'Không lưu được link. Hãy thử lại.')
      }
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return (
    <section className="card booking-section" aria-labelledby="abd-fl">
      <h2 id="abd-fl">Link file ảnh hoàn thiện</h2>
      {b.finalLink ? (
        <p>
          Link hiện tại:{' '}
          <a href={b.finalLink} target="_blank" rel="noopener noreferrer" className="break-all">
            {b.finalLink}
          </a>
        </p>
      ) : (
        <p className="field__hint">Chưa có link. Khách chỉ Nhận ảnh được khi đã có link và đã trả 70%.</p>
      )}
      <form className="form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="form__error" role="alert">
            {formError}
          </p>
        )}
        <div className="field">
          <label className="field__label" htmlFor="fl-url">
            Link file ảnh hoàn thiện
          </label>
          <input
            id="fl-url"
            type="url"
            inputMode="url"
            className="input"
            placeholder="https://"
            value={url}
            disabled={locked}
            onChange={(e) => {
              setUrl(e.target.value)
              setNotice('')
              if (submitted) setError(validateUrl(e.target.value))
            }}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? 'fl-url-error fl-url-hint' : 'fl-url-hint'}
          />
          <p className="field__hint" id="fl-url-hint">
            Bắt đầu bằng https://, tối đa {URL_MAX} ký tự.
          </p>
          {error && (
            <p className="field__error" id="fl-url-error">
              {error}
            </p>
          )}
        </div>
        <div className="form__actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={pending || locked}
            aria-describedby={locked ? 'fl-locked' : undefined}
          >
            {pending ? 'Đang lưu…' : b.finalLink ? 'Cập nhật link' : 'Lưu link'}
          </button>
          {locked && (
            <p className="form__reason" id="fl-locked">
              {lockReason}
            </p>
          )}
          <p className="form__status" role="status">
            {notice}
          </p>
        </div>
      </form>
    </section>
  )
}

function Cancel({ b, onCancelled }) {
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  // 409 không thuộc trạng thái (khách đang thanh toán, đến HH:MM — C2): khoá theo câu của máy chủ.
  const [serverLock, setServerLock] = useState('')
  const pendingRef = useRef(false)
  const startRef = useRef(null)
  const confirmRef = useRef(null)
  // 06-bookings.md cancel: chỉ khi Chờ cọc 30% / Đã đặt lịch.
  const statusLock =
    b.status === 'Chờ cọc 30%' || b.status === 'Đã đặt lịch' ? '' : `Booking ${b.status} — không hủy được.`
  const lockReason = statusLock || serverLock

  if (done) {
    return (
      <section className="card booking-section" aria-labelledby="abd-cancel">
        <h2 id="abd-cancel">Hủy booking</h2>
        <p className="notice" role="status">
          Đã hủy booking {b.code}. Hoàn cọc (nếu có) studio tự xử lý ngoài hệ thống.
        </p>
      </section>
    )
  }

  async function confirm() {
    if (pendingRef.current) return
    pendingRef.current = true
    setPending(true)
    setError('')
    try {
      const res = await apiFetch(`/api/bookings/${encodeURIComponent(b.code)}/cancel`, { method: 'POST' })
      setDone(true)
      onCancelled(res.booking)
    } catch (err) {
      if (err.status === 409) {
        setServerLock(err.message)
        setConfirming(false)
      } else setError(err.message || 'Không hủy được. Hãy thử lại.')
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return (
    <section className="card booking-section" aria-labelledby="abd-cancel">
      <h2 id="abd-cancel">Hủy booking</h2>
      <p className="field__hint">
        Chỉ hủy khi booking Chờ cọc 30% hoặc Đã đặt lịch. Khách không tự hủy trong hệ thống.
      </p>
      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}
      {lockReason || !confirming ? (
        <div className="form__actions">
          <button
            ref={startRef}
            type="button"
            className="btn btn--outline btn--danger"
            disabled={Boolean(lockReason)}
            aria-describedby={lockReason ? 'abd-cancel-locked' : undefined}
            onClick={() => {
              setConfirming(true)
              setTimeout(() => confirmRef.current?.focus(), 0)
            }}
          >
            Hủy booking
          </button>
          {lockReason && (
            <p className="form__reason" id="abd-cancel-locked">
              {lockReason}
            </p>
          )}
        </div>
      ) : (
        <div className="confirm" role="group" aria-labelledby="abd-confirm-text">
          <p id="abd-confirm-text" className="confirm__text">
            Hủy booking {b.code}? Người và phòng được nhả, nhắc lịch bị xoá, trạng thái thành Đã hủy và không đổi lại
            được. Khoản đã thu ({formatPrice(b.paid || 0)}) vẫn được ghi; hoàn cọc studio tự xử lý ngoài hệ thống.
          </p>
          <div className="form__actions">
            <button ref={confirmRef} type="button" className="btn btn--danger" disabled={pending} onClick={confirm}>
              {pending ? 'Đang hủy…' : 'Xác nhận hủy'}
            </button>
            <button
              type="button"
              className="btn btn--outline"
              disabled={pending}
              onClick={() => {
                setConfirming(false)
                setTimeout(() => startRef.current?.focus(), 0)
              }}
            >
              Không hủy
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
