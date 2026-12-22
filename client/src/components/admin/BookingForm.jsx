import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../../api.js'
import { formatDate, formatPrice } from '../../format.js'
import { latestRequestOf, proposalsOf } from '../../conversation.js'

// Booking mới (G6): POST /api/bookings (06-bookings.md). Ngày, giờ, gói, dịch vụ thêm lấy từ đề xuất MỚI NHẤT khách đã
// đồng ý (B3, C5). Người makeup (chỉ khi có makeup), thợ chụp và phòng phải trùng đề xuất (06-bookings.md: khác → 409)
// nên chỉ hiện để đọc và gửi đúng id của đề xuất (QĐ 6(a), Prompt 33). Admin chọn loại buổi chụp và người chỉnh ảnh
// (C11: bất kỳ thợ chụp nào, lấy từ GET /api/schedule theo staff[].skill). KHÔNG có ô giá (PO #6): giá chỉ để đọc.
const NOT_AGREED = 'Khách chưa đồng ý đề xuất giờ mới nhất — chưa tạo booking được.'
// Ô nhập của form; lỗi trên makeupStaffId / shootStaffId / roomId (không có ô) hiện trong khung lỗi chung.
const FIELDS = ['shootType', 'editStaffId']

/** Cọc 30% làm tròn xuống tới 1.000đ, còn lại 70% — cùng quy tắc của 06-bookings.md, chỉ để hiển thị trước khi tạo. */
function splitPrice(price) {
  const deposit = Math.floor((price * 0.3) / 1000) * 1000
  return { deposit, remainder: price - deposit }
}

export default function BookingForm({ conversation, catalogue, extraNames, resources, onCreated }) {
  const services = catalogue.services || []
  const proposals = proposalsOf(conversation)
  const latest = proposals.length ? proposals[proposals.length - 1] : null
  const agreed = latest?.status === 'Đã đồng ý' ? latest : null
  const service = agreed ? services.find((s) => (s.packages || []).some((p) => p.id === agreed.packageId)) : null
  const pkg = service ? service.packages.find((p) => p.id === agreed.packageId) : null
  const shootTypes = service?.shootTypes || []
  const request = latestRequestOf(conversation)
  const hasMakeup = Boolean(agreed?.extras?.includes('makeup'))
  const photographers = resources.staff.filter((s) => s.skill === 'photographer')

  // Mặc định theo đề xuất đã đồng ý; người chỉnh ảnh mặc định là thợ chụp của đề xuất (C11, GS-1024: Tuấn).
  const defaults = {
    shootType: shootTypes.includes(request?.shootType)
      ? request.shootType
      : shootTypes.length === 1
        ? shootTypes[0]
        : '',
    editStaffId: agreed?.shoot?.staff?.id || '',
  }
  // Giá trị Admin đã đổi, theo id đề xuất (đề xuất mới → về mặc định của đề xuất đó).
  const [edits, setEdits] = useState({ proposalId: null, values: {} })
  const values = { ...defaults, ...(edits.proposalId === agreed?.id ? edits.values : {}) }

  const [error, setError] = useState(null) // { message, reasons }
  const [fieldErrors, setFieldErrors] = useState({})
  const [pending, setPending] = useState(false)
  const [created, setCreated] = useState(null)
  const pendingRef = useRef(false)

  const existingBooking = !created && conversation.bookingId
  const blocked = existingBooking
    ? `Hội thoại này đã có booking ${conversation.bookingId} (kể cả khi booking đã hủy, một hội thoại chỉ gắn một booking). Khách muốn đặt lại thì gửi yêu cầu mới.`
    : !agreed
      ? NOT_AGREED
      : ''

  function change(name, value) {
    setEdits({ proposalId: agreed?.id ?? null, values: { ...values, [name]: value } })
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  function validate() {
    const e = {}
    if (!values.shootType) e.shootType = 'Vui lòng chọn loại buổi chụp.'
    if (!values.editStaffId) e.editStaffId = 'Vui lòng chọn người chỉnh ảnh.'
    return e
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (pendingRef.current || blocked) return
    setError(null)
    const e = validate()
    setFieldErrors(e)
    const first = FIELDS.find((f) => e[f])
    if (first) {
      document.getElementById(`bk-${first}`)?.focus()
      return
    }
    const body = {
      conversationId: conversation.id,
      proposalId: agreed.id,
      packageId: agreed.packageId,
      shootType: values.shootType,
      extras: agreed.extras,
      shootStaffId: agreed.shoot?.staff?.id,
      editStaffId: values.editStaffId,
      roomId: agreed.shoot?.room?.id,
    }
    // makeupStaffId chỉ gửi khi có makeup (06-bookings.md: có khi không có makeup → 400).
    if (hasMakeup) body.makeupStaffId = agreed.makeup?.staff?.id
    pendingRef.current = true
    setPending(true)
    try {
      const res = await apiFetch('/api/bookings', { method: 'POST', body })
      setCreated(res.booking)
      onCreated?.(res.booking)
    } catch (err) {
      const apiFields = err.status === 400 ? err.fields || {} : {}
      const mapped = Object.fromEntries(FIELDS.filter((f) => apiFields[f]).map((f) => [f, apiFields[f]]))
      const other = Object.entries(apiFields)
        .filter(([f]) => !FIELDS.includes(f))
        .map(([, msg]) => msg)
      setFieldErrors(mapped)
      const firstApi = FIELDS.find((f) => mapped[f])
      if (firstApi) document.getElementById(`bk-${firstApi}`)?.focus()
      if (!firstApi || other.length || err.reasons?.length) {
        // 409 ngoài giờ mở cửa hiện tại: reasons bằng chữ, suggestions = [] → Admin gửi đề xuất mới (06-bookings.md).
        setError({
          message: err.message || 'Không tạo được booking. Hãy thử lại.',
          reasons: [...(err.reasons || []), ...other],
        })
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
        <p>Booking chưa giữ lịch: lịch được giữ khi khách đặt cọc 30% thành công; ba việc được giao khi đó.</p>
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
  const disabled = Boolean(blocked)

  function staffSelect(name, label, list, hint) {
    const id = `bk-${name}`
    const describedBy =
      [fieldErrors[name] && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined
    return (
      <div className="field">
        <label className="field__label" htmlFor={id}>
          {label}
        </label>
        <select
          id={id}
          name={name}
          className="input"
          value={values[name]}
          onChange={(e) => change(name, e.target.value)}
          disabled={disabled}
          aria-invalid={fieldErrors[name] ? 'true' : undefined}
          aria-describedby={describedBy}
        >
          <option value="">Chọn</option>
          {list.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        {hint && (
          <p className="field__hint" id={`${id}-hint`}>
            {hint}
          </p>
        )}
        {fieldErrors[name] && (
          <p className="field__error" id={`${id}-error`}>
            {fieldErrors[name]}
          </p>
        )}
      </div>
    )
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="form__error" role="alert">
          <p>{error.message}</p>
          {error.reasons.length > 0 && (
            <ul className="reasons">
              {error.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          )}
        </div>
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
            <dd>
              {agreed.makeup.start}–{agreed.makeup.end}
            </dd>
          </div>
        )}
        {agreed?.makeup && (
          <div>
            <dt>Người makeup</dt>
            <dd>{agreed.makeup.staff?.name}</dd>
          </div>
        )}
        <div>
          <dt>Chụp</dt>
          <dd>{agreed ? `${agreed.shoot.start}–${agreed.shoot.end}` : '—'}</dd>
        </div>
        <div>
          <dt>Thợ chụp</dt>
          <dd>{agreed ? agreed.shoot.staff?.name : '—'}</dd>
        </div>
        <div>
          <dt>Phòng</dt>
          <dd>{agreed ? agreed.shoot.room?.name : '—'}</dd>
        </div>
      </dl>
      <p className="field__hint">
        {agreed
          ? `Theo đề xuất ${agreed.shootStart} khách đã đồng ý: giờ, người makeup, thợ chụp và phòng lấy đúng theo đề xuất này.`
          : 'Giờ, người và phòng lấy từ đề xuất khi khách đồng ý.'}
      </p>

      <div className="form__grid">
        <div className="field">
          <label className="field__label" htmlFor="bk-shootType">
            Loại buổi chụp
          </label>
          <select
            id="bk-shootType"
            name="shootType"
            className="input"
            value={values.shootType}
            onChange={(e) => change('shootType', e.target.value)}
            disabled={disabled}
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
        {staffSelect('editStaffId', 'Người chỉnh ảnh', photographers, 'Bất kỳ thợ chụp nào, có thể là chính thợ chụp.')}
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
          disabled={disabled || pending}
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
