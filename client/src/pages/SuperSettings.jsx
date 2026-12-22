import { useRef, useState } from 'react'
import { apiFetch } from '../api.js'
import DataState from '../components/DataState.jsx'
import { toMinutes } from '../format.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G11 — cài đặt hệ thống: GET /api/settings, PUT /api/settings (11-admin.md). Gửi đủ hai trường:
// openingHours {weekday: {open, close}, weekend: {open, close}} (C4) và reminderHoursBefore.
export default function SuperSettings() {
  usePageTitle('Cài đặt')
  const settings = useApiData('/api/settings')

  return (
    <section className="page page--form" aria-labelledby="st-title">
      <h1 id="st-title">Cài đặt</h1>
      <p className="page__lead">
        Giờ mở cửa (ngày thường và cuối tuần) dùng khi kiểm tra lịch, đề xuất giờ, tạo booking và đổi giờ; đổi giờ mở
        cửa không đổi các booking đã có. Số giờ nhắc lịch chỉ áp dụng cho nhắc lịch tạo sau khi lưu; nhắc đã tạo giữ
        nguyên.
      </p>
      <DataState {...settings} loadingMessage="Đang tải cài đặt…">
        {(data) => <SettingsForm initial={data} onSaved={(s) => settings.setData(s)} />}
      </DataState>
    </section>
  )
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
const HOURS_MIN = 1
const HOURS_MAX = 168
const DAYS = [
  { key: 'weekday', label: 'Ngày thường (Thứ Hai – Thứ Sáu)' },
  { key: 'weekend', label: 'Cuối tuần (Thứ Bảy, Chủ nhật)' },
]
// Ô của form theo thứ tự focus. Lỗi của cả một cặp giờ (khoá "openingHours.weekday" của máy chủ) nằm ở ô giờ đóng.
const INPUTS = ['weekday.open', 'weekday.close', 'weekend.open', 'weekend.close', 'hours']
const idOf = (name) => `st-${name.replace('.', '-')}`

function toValues(s) {
  return {
    'weekday.open': s.openingHours?.weekday?.open || '',
    'weekday.close': s.openingHours?.weekday?.close || '',
    'weekend.open': s.openingHours?.weekend?.open || '',
    'weekend.close': s.openingHours?.weekend?.close || '',
    hours: String(s.reminderHoursBefore ?? ''),
  }
}

/** errors: theo ô (INPUTS) + `${day}` cho lỗi của cả cặp giờ + `openingHours` cho lỗi chung. */
function validate(v) {
  const e = {}
  for (const { key } of DAYS) {
    const open = v[`${key}.open`]
    const close = v[`${key}.close`]
    if (!TIME_RE.test(open)) e[`${key}.open`] = 'Chọn giờ mở cửa dạng HH:MM.'
    if (!TIME_RE.test(close)) e[`${key}.close`] = 'Chọn giờ đóng cửa dạng HH:MM.'
    else if (TIME_RE.test(open) && toMinutes(close) <= toMinutes(open)) e[key] = 'Giờ đóng cửa phải sau giờ mở cửa.'
  }
  const h = Number(v.hours)
  if (v.hours === '' || !Number.isInteger(h) || h < HOURS_MIN || h > HOURS_MAX)
    e.hours = `Nhập số giờ nguyên từ ${HOURS_MIN} đến ${HOURS_MAX}.`
  return e
}

/** Lỗi 400 của máy chủ (11-admin.md): khoá "openingHours", "openingHours.weekday", "openingHours.weekend", "reminderHoursBefore". */
function fromApi(fields) {
  const e = {}
  if (fields.openingHours) e.openingHours = fields.openingHours
  for (const { key } of DAYS) if (fields[`openingHours.${key}`]) e[key] = fields[`openingHours.${key}`]
  if (fields.reminderHoursBefore) e.hours = fields.reminderHoursBefore
  return e
}

/** Ô đầu tiên có lỗi để đưa focus tới. */
function firstInvalid(e) {
  if (e.openingHours) return 'weekday.open'
  for (const name of INPUTS) {
    const day = name.split('.')[0]
    if (e[name] || (name.endsWith('.open') && e[day])) return name
  }
  return null
}

function SettingsForm({ initial, onSaved }) {
  const [values, setValues] = useState(() => toValues(initial))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)

  function change(name, value) {
    const next = { ...values, [name]: value }
    setValues(next)
    setNotice('')
    if (submitted) setErrors(validate(next))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (pendingRef.current) return
    setSubmitted(true)
    setFormError('')
    setNotice('')
    const e = validate(values)
    setErrors(e)
    const first = firstInvalid(e)
    if (first) {
      document.getElementById(idOf(first))?.focus()
      return
    }
    pendingRef.current = true
    setPending(true)
    try {
      const res = await apiFetch('/api/settings', {
        method: 'PUT',
        body: {
          openingHours: {
            weekday: { open: values['weekday.open'], close: values['weekday.close'] },
            weekend: { open: values['weekend.open'], close: values['weekend.close'] },
          },
          reminderHoursBefore: Number(values.hours),
        },
      })
      onSaved(res)
      setValues(toValues(res))
      setSubmitted(false)
      setNotice('Đã lưu cài đặt.')
    } catch (err) {
      const apiErrors = err.status === 400 ? fromApi(err.fields || {}) : {}
      const first = firstInvalid(apiErrors) || (apiErrors.hours ? 'hours' : null)
      if (first) {
        setErrors(apiErrors)
        document.getElementById(idOf(first))?.focus()
      } else {
        setFormError(err.message || 'Không lưu được cài đặt. Hãy thử lại.')
      }
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  // Ô giờ: sai riêng ô, sai cả cặp (khoá openingHours.<day>) hoặc sai chung (openingHours) đều đánh dấu.
  function timeInput(day, part, label) {
    const name = `${day}.${part}`
    const id = idOf(name)
    const pairErrorId = `st-${day}-error`
    const invalid = errors[name] || errors[day] || errors.openingHours
    const describedBy =
      [errors[name] && `${id}-error`, errors[day] && pairErrorId, errors.openingHours && 'st-openingHours-error']
        .filter(Boolean)
        .join(' ') || undefined
    return (
      <div className="field">
        <label className="field__label" htmlFor={id}>
          {label}
        </label>
        <input
          id={id}
          type="time"
          className="input"
          value={values[name]}
          onChange={(e) => change(name, e.target.value)}
          aria-invalid={invalid ? 'true' : undefined}
          aria-describedby={describedBy}
        />
        {errors[name] && (
          <p className="field__error" id={`${id}-error`}>
            {errors[name]}
          </p>
        )}
      </div>
    )
  }

  const hoursDescribedBy = [errors.hours && 'st-hours-error', 'st-hours-hint'].filter(Boolean).join(' ')

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="form__error" role="alert">
          {formError}
        </p>
      )}
      {errors.openingHours && (
        <p className="field__error" id="st-openingHours-error">
          {errors.openingHours}
        </p>
      )}
      {DAYS.map(({ key, label }) => (
        <fieldset key={key} className="fieldset">
          <legend className="field__label">Giờ mở cửa — {label}</legend>
          <div className="form__grid">
            {timeInput(key, 'open', 'Giờ mở cửa')}
            {timeInput(key, 'close', 'Giờ đóng cửa')}
          </div>
          {errors[key] && (
            <p className="field__error" id={`st-${key}-error`}>
              {errors[key]}
            </p>
          )}
        </fieldset>
      ))}
      <div className="field">
        <label className="field__label" htmlFor="st-hours">
          Gửi nhắc lịch trước buổi chụp (giờ)
        </label>
        <input
          id="st-hours"
          type="number"
          inputMode="numeric"
          min={HOURS_MIN}
          max={HOURS_MAX}
          step="1"
          className="input"
          value={values.hours}
          onChange={(e) => change('hours', e.target.value)}
          aria-invalid={errors.hours ? 'true' : undefined}
          aria-describedby={hoursDescribedBy}
        />
        <p className="field__hint" id="st-hours-hint">
          Số nguyên từ {HOURS_MIN} đến {HOURS_MAX} (7 ngày), tính trước mốc sớm nhất của buổi chụp. Chỉ áp dụng cho nhắc
          lịch tạo sau khi lưu.
        </p>
        {errors.hours && (
          <p className="field__error" id="st-hours-error">
            {errors.hours}
          </p>
        )}
      </div>
      <div className="form__actions">
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? 'Đang lưu…' : 'Lưu cài đặt'}
        </button>
        <p className="form__status" aria-live="polite">
          {notice}
        </p>
      </div>
    </form>
  )
}
