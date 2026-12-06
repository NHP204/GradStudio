import { useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { apiFetch } from '../api.js'
import AuthImage from '../components/AuthImage.jsx'
import BookingStatus from '../components/BookingStatus.jsx'
import DataState from '../components/DataState.jsx'
import PayButton from '../components/PayButton.jsx'
import PaymentResult from '../components/PaymentResult.jsx'
import { formatPrice } from '../format.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G9 — khách xem bộ ảnh, chọn ảnh (PUT /api/bookings/:code/selection), trả 70% (POST /api/bookings/:code/payments
// {kind: remainder} → redirectUrl của VNPay), Nhận ảnh (POST /api/bookings/:code/receive).
// Đọc: GET /api/bookings/:code (06) và GET /api/bookings/:code/photos (10). limit lấy từ API (PO #9).
// Ảnh xem trước cần token: AuthImage tải GET …/photos/:photoId/file thành blob (10-photos.md).
export default function Gallery() {
  const { code } = useParams()
  const [params] = useSearchParams()
  const paymentId = params.get('payment')
  usePageTitle(`Ảnh của booking ${code}`)

  const booking = useApiData(`/api/bookings/${encodeURIComponent(code)}`)
  const gallery = useApiData(`/api/bookings/${encodeURIComponent(code)}/photos`)
  const error = booking.error || gallery.error
  const fatal = error && [403, 404].includes(error.status)
  const state = {
    loading: booking.loading || gallery.loading,
    error,
    retry: fatal ? undefined : booking.error ? booking.retry : gallery.retry,
    data: booking.data && gallery.data ? { booking: booking.data.booking, gallery: gallery.data } : null,
  }
  const b = booking.data?.booking

  return (
    <section className="page gallery-page" aria-labelledby="gl-title">
      <p>
        <Link to={`/bookings/${encodeURIComponent(code)}`} className="back-link">
          ← Booking {code}
        </Link>
      </p>
      <div className="chat-page__head">
        <h1 id="gl-title">Ảnh của booking {code}</h1>
        {b && (
          <p className="chat-page__status">
            <BookingStatus status={b.status} />
          </p>
        )}
      </div>

      {paymentId && <PaymentResult paymentId={paymentId} code={code} booking={b} />}

      <DataState {...state} loadingMessage="Đang tải bộ ảnh…">
        {(data) => (
          <GalleryBody
            b={data.booking}
            g={data.gallery}
            onSelectionSaved={(res) => gallery.setData((g) => (g ? { ...g, ...res } : g))}
            onReceived={(nb) => booking.setData({ booking: nb })}
          />
        )}
      </DataState>
    </section>
  )
}

function GalleryBody({ b, g, onSelectionSaved, onReceived }) {
  const photos = g.photos || []
  const savedCount = (g.selected || []).length
  return (
    <div className="booking-body">
      {photos.length === 0 ? (
        <p className="state state--empty">Studio chưa đưa ảnh xem trước lên.</p>
      ) : (
        <SelectionForm b={b} g={g} onSaved={onSelectionSaved} />
      )}
      <RemainderPayment b={b} savedCount={savedCount} />
      <Receive b={b} onReceived={onReceived} />
    </div>
  )
}

function SelectionForm({ b, g, onSaved }) {
  const limit = g.limit
  const [chosen, setChosen] = useState(() => new Set(g.selected || []))
  // Danh sách đã lưu đổi theo câu trả lời của API → ô chọn theo danh sách mới.
  const savedKey = `${(g.selected || []).join(',')}|${g.locked}`
  const [syncedKey, setSyncedKey] = useState(savedKey)
  if (syncedKey !== savedKey) {
    setSyncedKey(savedKey)
    setChosen(new Set(g.selected || []))
  }
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)

  const editable = !g.locked && b.status === 'Đã đặt lịch'
  const count = chosen.size
  const over = count > limit
  const saved = g.selected || []
  const dirty = saved.length !== count || saved.some((id) => !chosen.has(id))

  function toggle(id, checked) {
    const next = new Set(chosen)
    if (checked) next.add(id)
    else next.delete(id)
    setChosen(next)
    setNotice('')
    setError(next.size > limit ? `Chọn tối đa ${limit} ảnh (bạn đang chọn ${next.size}).` : '')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (pendingRef.current || !editable) return
    setFormError('')
    setNotice('')
    if (count === 0) {
      setError('Hãy chọn ít nhất 1 ảnh.')
      return
    }
    if (over) {
      setError(`Chọn tối đa ${limit} ảnh (bạn đang chọn ${count}).`)
      return // KHÔNG gửi
    }
    setError('')
    // Giữ thứ tự ảnh trong bộ ảnh.
    const photoIds = g.photos.map((p) => p.id).filter((id) => chosen.has(id))
    pendingRef.current = true
    setPending(true)
    try {
      const res = await apiFetch(`/api/bookings/${encodeURIComponent(b.code)}/selection`, {
        method: 'PUT',
        body: { photoIds },
      })
      setNotice(`Đã lưu ${res.selected.length} ảnh.`)
      onSaved(res)
    } catch (err) {
      if (err.status === 400 && err.fields?.photoIds) setError(err.fields.photoIds)
      else setFormError(err.message || 'Không lưu được. Hãy thử lại.')
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  const lockedText = g.locked
    ? 'Danh sách ảnh đã khóa vì bạn đã thanh toán 70%.'
    : b.status !== 'Đã đặt lịch'
      ? `Booking đang ${b.status}, không đổi được ảnh đã chọn.`
      : ''

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate aria-labelledby="gl-pick">
      <h2 id="gl-pick">Chọn ảnh để chỉnh</h2>
      <p className="counter" aria-live="polite">
        Đã chọn {count}/{limit}
        {!dirty && saved.length > 0 && ' · đã lưu'}
        {dirty && editable && ' · chưa lưu'}
      </p>
      {lockedText ? (
        <p className="notice notice--muted">{lockedText}</p>
      ) : (
        <p className="field__hint">
          Chọn tối đa {limit} ảnh. Bạn đổi lại được cho tới khi thanh toán 70% còn lại.
        </p>
      )}
      {formError && (
        <p className="form__error" role="alert">
          {formError}
        </p>
      )}
      <fieldset
        className="fieldset photo-pick"
        disabled={!editable}
        aria-describedby={error ? 'gl-pick-error' : undefined}
      >
        <legend className="field__label">Ảnh xem trước ({g.photos.length} ảnh)</legend>
        {error && (
          <p className="field__error" id="gl-pick-error">
            {error}
          </p>
        )}
        <ul className="photo-grid">
          {g.photos.map((p) => {
            const id = `pick-${p.id}`
            const checked = chosen.has(p.id)
            return (
              <li key={p.id}>
                <div className={`pick${checked ? ' pick--on' : ''}`}>
                  <input id={id} type="checkbox" checked={checked} onChange={(e) => toggle(p.id, e.target.checked)} />
                  <label htmlFor={id}>
                    <AuthImage src={p.url} alt={p.alt} width="400" height="300" retryable={false} />
                    <span className="pick__text">Chọn ảnh {p.id}</span>
                  </label>
                </div>
              </li>
            )
          })}
        </ul>
      </fieldset>
      {editable && (
        <div className="form__actions">
          <button type="submit" className="btn btn--primary" disabled={pending}>
            {pending ? 'Đang lưu…' : 'Lưu ảnh đã chọn'}
          </button>
          <p className="form__status" role="status">
            {notice}
          </p>
        </div>
      )}
    </form>
  )
}

function RemainderPayment({ b, savedCount }) {
  const deposit = b.payments?.deposit?.status
  const remainder = b.payments?.remainder?.status
  if (b.status === 'Đã hủy') return null
  const paid = remainder === 'Đã thanh toán'
  const reason =
    b.status !== 'Đã đặt lịch' || deposit !== 'Đã thanh toán'
      ? 'Chỉ thanh toán 70% sau khi đã cọc và booking Đã đặt lịch.'
      : savedCount === 0
        ? 'Hãy lưu ảnh đã chọn trước khi thanh toán.'
        : ''
  return (
    <section className="card booking-section" aria-labelledby="gl-pay">
      <h2 id="gl-pay">Thanh toán 70% còn lại</h2>
      <dl className="request-card__list pay-list">
        <div>
          <dt>Còn lại 70%</dt>
          <dd>
            {formatPrice(b.remainder)} · {remainder}
          </dd>
        </div>
      </dl>
      {paid ? (
        <p className="field__hint">Bạn đã thanh toán 70% còn lại.</p>
      ) : (
        <>
          <PayButton
            code={b.code}
            kind="remainder"
            amount={b.remainder}
            label={`Thanh toán 70% còn lại (${formatPrice(b.remainder)})`}
            disabled={Boolean(reason)}
            describedBy={reason ? 'gl-pay-reason' : undefined}
          />
          {reason && (
            <p className="form__reason" id="gl-pay-reason">
              {reason}
            </p>
          )}
        </>
      )}
    </section>
  )
}

function Receive({ b, onReceived }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const pendingRef = useRef(false)
  if (b.status === 'Đã hủy') return null

  const reasons = []
  if (b.payments?.remainder?.status !== 'Đã thanh toán') reasons.push('Cần thanh toán 70% còn lại')
  if (!b.finalLink) reasons.push('Studio chưa gửi link file hoàn thiện')

  async function receive() {
    if (pendingRef.current) return
    pendingRef.current = true
    setPending(true)
    setError('')
    try {
      const res = await apiFetch(`/api/bookings/${encodeURIComponent(b.code)}/receive`, { method: 'POST' })
      setDone(true)
      onReceived(res.booking)
    } catch (err) {
      setError(err.message || 'Chưa nhận ảnh được. Hãy thử lại.')
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return (
    <section className="card booking-section" aria-labelledby="gl-recv">
      <h2 id="gl-recv">Nhận ảnh</h2>
      {b.finalLink && (
        <p>
          <a href={b.finalLink} target="_blank" rel="noopener noreferrer" className="btn btn--outline">
            Mở file ảnh hoàn thiện (tab mới)
          </a>
        </p>
      )}
      <div aria-live="polite">
        {b.status === 'Hoàn thành' && (
          <p className="result result--ok">
            <span className="result__title">
              {done ? 'Đã nhận ảnh — buổi chụp Hoàn thành.' : 'Bạn đã nhận ảnh — buổi chụp Hoàn thành.'}
            </span>
          </p>
        )}
      </div>
      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}
      {b.status !== 'Hoàn thành' && (
        <div className="form__actions">
          <button
            type="button"
            className="btn btn--primary"
            disabled={reasons.length > 0 || pending}
            aria-describedby={reasons.length ? 'gl-recv-reason' : undefined}
            onClick={receive}
          >
            {pending ? 'Đang gửi…' : 'Nhận ảnh'}
          </button>
          {reasons.length > 0 && (
            <p className="form__reason" id="gl-recv-reason">
              {reasons.join('; ')}.
            </p>
          )}
        </div>
      )}
    </section>
  )
}
