import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../api.js'
import DataState from '../components/DataState.jsx'
import { formatDuration, formatPrice } from '../format.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G3 — khách gửi yêu cầu đặt chụp. Lựa chọn lấy từ GET /api/catalogue; gửi POST /api/booking-requests
// (docs/api/03-conversations.md). Không có ô giá: giá gói chỉ để đọc, máy chủ tính giá (PO #6).
export default function BookingRequest() {
  usePageTitle('Gửi yêu cầu đặt chụp')
  const catalogue = useApiData('/api/catalogue')

  return (
    <section className="page page--form" aria-labelledby="request-title">
      <h1 id="request-title">Gửi yêu cầu đặt chụp</h1>
      <p className="page__lead">
        Chọn loại buổi chụp, gói, ngày và giờ bạn muốn. Yêu cầu hiện trong chat để studio kiểm tra người, phòng
        và trả lời bạn; lịch chỉ được giữ sau khi đặt cọc 30%.
      </p>
      <DataState
        {...catalogue}
        loadingMessage="Đang tải các gói chụp…"
        isEmpty={(d) => !d?.services?.some((s) => s.packages?.length && s.shootTypes?.length)}
        emptyMessage="Studio chưa có gói chụp nào để đặt. Bạn có thể hỏi studio trong chat."
      >
        {(data) => <RequestForm catalogue={data} />}
      </DataState>
      <p>
        <Link to="/chat">Quay lại chat với studio</Link>
      </p>
    </section>
  )
}

// Giới hạn theo hợp đồng POST /api/booking-requests.
const NOTE_MAX = 500
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
const FIELDS = ['shootType', 'packageId', 'date', 'shootStart', 'extras', 'note']

function isRealDate(value) {
  const m = DATE_RE.exec(value)
  if (!m) return false
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const dt = new Date(Date.UTC(y, mo - 1, d))
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d
}

function serviceOfShootType(services, shootType) {
  return services.find((s) => s.shootTypes?.includes(shootType)) || null
}

function validate(values, services, extraIds) {
  const errors = {}
  const service = serviceOfShootType(services, values.shootType)
  if (!values.shootType) errors.shootType = 'Vui lòng chọn loại buổi chụp.'
  else if (!service) errors.shootType = 'Loại buổi chụp không có trong danh sách.'
  if (!values.packageId) errors.packageId = 'Vui lòng chọn gói.'
  else if (service && !service.packages.some((p) => p.id === values.packageId))
    errors.packageId = 'Gói này không thuộc loại buổi chụp đã chọn.'
  if (!values.date) errors.date = 'Vui lòng chọn ngày chụp.'
  else if (!isRealDate(values.date)) errors.date = 'Ngày chụp không hợp lệ.'
  if (!values.shootStart) errors.shootStart = 'Vui lòng chọn giờ bắt đầu chụp.'
  else if (!TIME_RE.test(values.shootStart)) errors.shootStart = 'Giờ chụp dạng HH:MM, từ 00:00 đến 23:59.'
  if (values.extras.some((x) => !extraIds.includes(x))) errors.extras = 'Dịch vụ thêm không có trong danh sách.'
  if (values.note.length > NOTE_MAX) errors.note = `Ghi chú tối đa ${NOTE_MAX} ký tự (hiện có ${values.note.length}).`
  return errors
}

function focusField(name) {
  const el =
    name === 'extras'
      ? document.querySelector('#req-extras input')
      : document.getElementById(`req-${name}`)
  el?.focus()
}

function RequestForm({ catalogue }) {
  const navigate = useNavigate()
  const services = (catalogue.services || []).filter((s) => s.packages?.length && s.shootTypes?.length)
  const extras = catalogue.extras || []
  const extraIds = extras.map((e) => e.id)

  const [values, setValues] = useState({
    shootType: '',
    packageId: '',
    date: '',
    shootStart: '',
    extras: [],
    note: '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)

  const service = serviceOfShootType(services, values.shootType)
  const packages = service ? service.packages : []
  const selectedPackage = packages.find((p) => p.id === values.packageId) || null

  function update(nextValues) {
    setValues(nextValues)
    if (submitted) setErrors(validate(nextValues, services, extraIds))
  }

  function handleChange(event) {
    const { name, value } = event.target
    const next = { ...values, [name]: value }
    if (name === 'shootType') {
      // Đổi loại buổi chụp: giữ gói nếu còn thuộc dịch vụ mới, nếu dịch vụ chỉ có một gói thì chọn sẵn.
      const s = serviceOfShootType(services, value)
      const pkgs = s ? s.packages : []
      if (!pkgs.some((p) => p.id === values.packageId)) next.packageId = pkgs.length === 1 ? pkgs[0].id : ''
    }
    update(next)
  }

  function handleExtra(event) {
    const { value, checked } = event.target
    const set = new Set(values.extras)
    if (checked) set.add(value)
    else set.delete(value)
    update({ ...values, extras: extraIds.filter((id) => set.has(id)) })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (pendingRef.current) return
    setSubmitted(true)
    setFormError('')

    const clientErrors = validate(values, services, extraIds)
    setErrors(clientErrors)
    const firstInvalid = FIELDS.find((f) => clientErrors[f])
    if (firstInvalid) {
      focusField(firstInvalid)
      return
    }

    pendingRef.current = true
    setPending(true)
    try {
      await apiFetch('/api/booking-requests', {
        method: 'POST',
        body: {
          shootType: values.shootType,
          packageId: values.packageId,
          date: values.date,
          shootStart: values.shootStart,
          extras: values.extras,
          note: values.note,
        },
      })
      navigate('/chat', {
        state: { notice: 'Đã gửi yêu cầu đặt chụp. Studio sẽ kiểm tra lịch và trả lời bạn trong chat.' },
      })
    } catch (err) {
      pendingRef.current = false
      setPending(false)
      const apiErrors = {}
      if (err.status === 400) for (const f of FIELDS) if (err.fields?.[f]) apiErrors[f] = err.fields[f]
      const first = FIELDS.find((f) => apiErrors[f])
      if (first) {
        setErrors(apiErrors)
        focusField(first)
      } else {
        setFormError(err.message || 'Không gửi được yêu cầu. Hãy thử lại.')
      }
    }
  }

  function described(name, hint) {
    const ids = [errors[name] && `req-${name}-error`, hint && `req-${name}-hint`].filter(Boolean)
    return ids.length ? ids.join(' ') : undefined
  }

  function fieldError(name) {
    return errors[name] ? (
      <p className="field__error" id={`req-${name}-error`}>
        {errors[name]}
      </p>
    ) : null
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="form__error" role="alert">
          {formError}
        </p>
      )}

      <div className="form__grid">
        <div className="field">
          <label className="field__label" htmlFor="req-shootType">
            Loại buổi chụp
          </label>
          <select
            id="req-shootType"
            name="shootType"
            className="input"
            value={values.shootType}
            onChange={handleChange}
            aria-invalid={errors.shootType ? 'true' : undefined}
            aria-describedby={described('shootType')}
          >
            <option value="">Chọn loại buổi chụp</option>
            {services.map((s) => (
              <optgroup key={s.id} label={s.name}>
                {s.shootTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {fieldError('shootType')}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="req-packageId">
            Gói
          </label>
          <select
            id="req-packageId"
            name="packageId"
            className="input"
            value={values.packageId}
            onChange={handleChange}
            disabled={!service}
            aria-invalid={errors.packageId ? 'true' : undefined}
            aria-describedby={described('packageId', true)}
          >
            <option value="">{service ? 'Chọn gói' : 'Chọn loại buổi chụp trước'}</option>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <p className="field__hint" id="req-packageId-hint">
            {selectedPackage
              ? `Giá gói: ${formatPrice(selectedPackage.price, selectedPackage.priceUnit)} · ${formatDuration(selectedPackage.durationMinutes)} chụp · ${selectedPackage.editedPhotos} ảnh chỉnh. Giá do hệ thống tính theo gói, đã gồm dịch vụ thêm.`
              : 'Giá gói hiện ở đây sau khi chọn gói; giá do hệ thống tính theo gói.'}
          </p>
          {fieldError('packageId')}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="req-date">
            Ngày chụp
          </label>
          <input
            id="req-date"
            name="date"
            type="date"
            className="input"
            value={values.date}
            onChange={handleChange}
            aria-invalid={errors.date ? 'true' : undefined}
            aria-describedby={described('date')}
          />
          {fieldError('date')}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="req-shootStart">
            Giờ bắt đầu chụp
          </label>
          <input
            id="req-shootStart"
            name="shootStart"
            type="time"
            className="input"
            value={values.shootStart}
            onChange={handleChange}
            aria-invalid={errors.shootStart ? 'true' : undefined}
            aria-describedby={described('shootStart', true)}
          />
          <p className="field__hint" id="req-shootStart-hint">
            Giờ bắt đầu chụp; nếu chọn makeup, makeup bắt đầu trước giờ này.
          </p>
          {fieldError('shootStart')}
        </div>
      </div>

      {extras.length > 0 && (
        <fieldset
          id="req-extras"
          className="fieldset"
          aria-describedby={errors.extras ? 'req-extras-error' : undefined}
        >
          <legend className="field__label">Dịch vụ thêm (không tính thêm tiền)</legend>
          {extras.map((e) => (
            <div key={e.id} className="check">
              <input
                id={`req-extra-${e.id}`}
                type="checkbox"
                name="extras"
                value={e.id}
                checked={values.extras.includes(e.id)}
                onChange={handleExtra}
              />
              <label htmlFor={`req-extra-${e.id}`}>
                <span className="check__name">{e.name}</span>
                {e.description && <span className="check__desc"> — {e.description}</span>}
                {e.minutesBefore != null && (
                  <span className="check__desc"> Bắt đầu {formatDuration(e.minutesBefore)} trước giờ chụp.</span>
                )}
              </label>
            </div>
          ))}
          {fieldError('extras')}
        </fieldset>
      )}

      <div className="field">
        <label className="field__label" htmlFor="req-note">
          Ghi chú (không bắt buộc)
        </label>
        <textarea
          id="req-note"
          name="note"
          className="input textarea"
          rows={3}
          value={values.note}
          onChange={handleChange}
          aria-invalid={errors.note ? 'true' : undefined}
          aria-describedby={described('note', true)}
        />
        <p className="field__hint" id="req-note-hint">
          {values.note.length}/{NOTE_MAX} ký tự
        </p>
        {fieldError('note')}
      </div>

      <div className="form__actions">
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? 'Đang gửi yêu cầu…' : 'Gửi yêu cầu'}
        </button>
      </div>
    </form>
  )
}
