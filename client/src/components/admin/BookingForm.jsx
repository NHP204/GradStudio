import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../../api.js'
import { formatDate, formatPrice, windowText } from '../../format.js'
import { latestRequestOf, proposalsOf } from '../../conversation.js'

// Booking mới (G6): POST /api/bookings (06-bookings.md). Ngày, giờ, người, phòng, gói, dịch vụ thêm lấy từ đề xuất
// khách đã đồng ý (hợp đồng bắt trùng gói/extras với đề xuất). Admin chỉ chọn loại buổi chụp.
// KHÔNG có ô giá (PO #6): giá chỉ để đọc.
const NOT_AGREED = 'Khách chưa đồng ý giờ đề xuất — chưa tạo booking được.'

/** Cọc 30% làm tròn xuống tới 1.000đ, còn lại 70% — cùng quy tắc của 06-bookings.md, chỉ để hiển thị. */
function splitPrice(price) {
  const deposit = Math.floor((price * 0.3) / 1000) * 1000
  return { deposit, remainder: price - deposit }
}

export default function BookingForm({ conversation, catalogue, extraNames, onCreated }) {
  const services = catalogue.services || []
  const proposals = proposalsOf(conversation)
  const agreed = [...proposals].reverse().find((p) => p.status === 'Đã đồng ý') || null
  const service = agreed ? services.find((s) => (s.packages || []).some((p) => p.id === agreed.packageId)) : null
  const pkg = service ? service.packages.find((p) => p.id === agreed.packageId) : null
  const shootTypes = service?.shootTypes || []
  const request = latestRequestOf(conversation)

  const [shootType, setShootType] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [pending, setPending] = useState(false)
  const [created, setCreated] = useState(null)
  const pendingRef = useRef(false)

  // Mặc định: loại của yêu cầu gần nhất nếu thuộc dịch vụ của gói, hoặc loại duy nhất của dịch vụ.
  const defaultType =
    shootTypes.includes(request?.shootType) ? request.shootType : shootTypes.length === 1 ? shootTypes[0] : ''
  const chosenType = shootType || defaultType

  const existingBooking = !created && conversation.bookingId
  const blocked = existingBooking
    ? `Hội thoại này đã có booking ${conversation.bookingId}.`
    : !agreed
      ? NOT_AGREED
      : ''

  async function handleSubmit(event) {
    event.preventDefault()
    if (pendingRef.current || blocked) return
    setError('')
    if (!chosenType) {
      setFieldErrors({ shootType: 'Vui lòng chọn loại buổi chụp.' })
      document.getElementById('bk-shootType')?.focus()
      return
    }
    setFieldErrors({})
    pendingRef.current = true
    setPending(true)
    try {
      const res = await apiFetch('/api/bookings', {
        method: 'POST',
        body: {
          conversationId: conversation.id,
          proposalId: agreed.id,
          packageId: agreed.packageId,
          shootType: chosenType,
          extras: agreed.extras,
        },
      })
      setCreated(res.booking)
      onCreated?.(res.booking)
    } catch (err) {
      if (err.status === 400 && err.fields?.shootType) {
        setFieldErrors({ shootType: err.fields.shootType })
        document.getElementById('bk-shootType')?.focus()
      } else {
        const detail = err.status === 400 ? Object.values(err.fields || {}).join(' ') : ''
        setError([err.message || 'Không tạo được booking. Hãy thử lại.', detail].filter(Boolean).join(' '))
      }
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  if (created) {
    return (
      <div className="card booking-created" role="status">
        <p className="booking-created__title">
          Đã tạo booking {created.code} · {created.status}
        </p>
        <dl className="request-card__list">
          <div>
            <dt>Giá</dt>
            <dd>{formatPrice(created.price)}</dd>
          </div>
          <div>
            <dt>Cọc 30%</dt>
            <dd>{formatPrice(created.deposit)}</dd>
          </div>
          <div>
            <dt>Còn lại 70%</dt>
            <dd>{formatPrice(created.remainder)}</dd>
          </div>
        </dl>
        <p>Booking chưa giữ lịch: lịch được giữ khi khách đặt cọc 30% thành công.</p>
        <p>
          <Link to={`/admin/bookings/${encodeURIComponent(created.code)}`} className="btn btn--outline">
            Xem booking {created.code}
          </Link>
        </p>
      </div>
    )
  }

  const prices = pkg ? splitPrice(pkg.price) : null
  const extras = agreed?.extras || []

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}
      <dl className="request-card__list booking-summary">
        <div>
          <dt>Hội thoại</dt>
          <dd>{conversation.customer?.name}</dd>
        </div>
        <div>
          <dt>Gói</dt>
          <dd>{agreed ? agreed.packageName : '—'}</dd>
        </div>
        <div>
          <dt>Dịch vụ thêm</dt>
          <dd>{agreed ? (extras.length ? extras.map((id) => extraNames[id] || id).join(', ') : 'Không') : '—'}</dd>
        </div>
        <div>
          <dt>Ngày</dt>
          <dd>{agreed ? formatDate(agreed.date) : '—'}</dd>
        </div>
        {agreed?.makeup && (
          <div>
            <dt>Makeup</dt>
            <dd>{windowText(agreed.makeup)}</dd>
          </div>
        )}
        <div>
          <dt>Chụp</dt>
          <dd>{agreed ? windowText(agreed.shoot) : '—'}</dd>
        </div>
      </dl>
      <p className="field__hint">
        {agreed
          ? `Theo đề xuất ${agreed.shootStart} khách đã đồng ý.`
          : 'Giờ, người và phòng lấy từ đề xuất khi khách đồng ý.'}
      </p>

      <div className="field">
        <label className="field__label" htmlFor="bk-shootType">
          Loại buổi chụp
        </label>
        <select
          id="bk-shootType"
          name="shootType"
          className="input"
          value={chosenType}
          onChange={(e) => {
            setShootType(e.target.value)
            setFieldErrors({})
          }}
          disabled={!agreed || Boolean(existingBooking)}
          aria-invalid={fieldErrors.shootType ? 'true' : undefined}
          aria-describedby={fieldErrors.shootType ? 'bk-shootType-error' : undefined}
        >
          <option value="">{agreed ? 'Chọn loại buổi chụp' : 'Chờ khách đồng ý giờ'}</option>
          {shootTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        {fieldErrors.shootType && (
          <p className="field__error" id="bk-shootType-error">
            {fieldErrors.shootType}
          </p>
        )}
      </div>

      {/* Giá chỉ để đọc — không có ô nhập giá (PO #6). */}
      <div className="price-box">
        <p className="field__label">Giá (do hệ thống tính theo gói)</p>
        {prices ? (
          <dl className="request-card__list">
            <div>
              <dt>Giá gói</dt>
              <dd>{formatPrice(pkg.price, pkg.priceUnit)}</dd>
            </div>
            <div>
              <dt>Cọc 30%</dt>
              <dd>{formatPrice(prices.deposit)}</dd>
            </div>
            <div>
              <dt>Còn lại 70%</dt>
              <dd>{formatPrice(prices.remainder)}</dd>
            </div>
          </dl>
        ) : (
          <p className="field__hint">Hiện giá sau khi khách đồng ý một đề xuất.</p>
        )}
      </div>

      <div className="form__actions">
        <button
          type="submit"
          className="btn btn--primary"
          disabled={Boolean(blocked) || pending}
          aria-describedby={blocked ? 'bk-blocked' : undefined}
        >
          {pending ? 'Đang tạo booking…' : 'Tạo booking'}
        </button>
        {blocked && (
          <p className="form__reason" id="bk-blocked">
            {blocked}
            {existingBooking && (
              <>
                {' '}
                <Link to={`/admin/bookings/${encodeURIComponent(conversation.bookingId)}`}>
                  Xem booking {conversation.bookingId}
                </Link>
              </>
            )}
          </p>
        )}
      </div>
    </form>
  )
}
