import { useRef, useState } from 'react'
import { apiFetch } from '../api.js'
import DataState from '../components/DataState.jsx'
import { toMinutes } from '../format.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G11 — cài đặt hệ thống: GET /api/settings, PUT /api/settings (11-admin.md). Gửi đủ cả hai trường.
export default function SuperSettings() {
  usePageTitle('Cài đặt')
  const settings = useApiData('/api/settings')

  return (
    <section className="page page--form" aria-labelledby="st-title">
      <h1 id="st-title">Cài đặt</h1>
      <p className="page__lead">
        Giờ mở cửa dùng cho kiểm tra trùng lịch và đề xuất giờ; đổi giờ không đổi các booking đã có. Số giờ nhắc lịch áp
        dụng cho các nhắc lịch chưa gửi.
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

function validate(v) {
  const e = {}
  if (!TIME_RE.test(v.open)) e.open = 'Chọn giờ mở cửa dạng HH:MM.'
  if (!TIME_RE.test(v.close)) e.close = 'Chọn giờ đóng cửa dạng HH:MM.'
  else if (!e.open && toMinutes(v.close) <= toMinutes(v.open)) e.close = 'Giờ đóng cửa phải sau giờ mở cửa.'
  const h = Number(v.hours)
  if (v.hours === '' || !Number.isInteger(h) || h < HOURS_MIN || h > HOURS_MAX)
    e.hours = `Nhập số giờ nguyên từ ${HOURS_MIN} đến ${HOURS_MAX}.`
  return e
}

const IDS = { open: 'st-open', close: 'st-close', hours: 'st-hours' }

function SettingsForm({ initial, onSaved }) {
  const [values, setValues] = useState({
    open: initial.openingHours?.open || '',
    close: initial.openingHours?.close || '',
    hours: String(initial.reminderHoursBefore ?? ''),
  })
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
    const first = ['open', 'close', 'hours'].find((f) => e[f])
    if (first) {
      document.getElementById(IDS[first])?.focus()
      return
    }
    pendingRef.current = true
    setPending(true)
    try {
      const res = await apiFetch('/api/settings', {
        method: 'PUT',
        body: { openingHours: { open: values.open, close: values.close }, reminderHoursBefore: Number(values.hours) },
      })
      onSaved(res)
      setValues({ open: res.openingHours.open, close: res.openingHours.close, hours: String(res.reminderHoursBefore) })
      setSubmitted(false)
      setNotice('Đã lưu cài đặt.')
    } catch (err) {
      if (err.status === 400 && (err.fields?.openingHours || err.fields?.reminderHoursBefore)) {
        // openingHours là một trường chung cho giờ mở và giờ đóng → hiện ở ô giờ đóng (cả hai ô đánh dấu sai).
        setErrors({ close: err.fields.openingHours, openPair: Boolean(err.fields.openingHours), hours: err.fields.reminderHoursBefore })
        document.getElementById(err.fields.openingHours ? IDS.close : IDS.hours)?.focus()
      } else {
        setFormError(err.message || 'Không lưu được cài đặt. Hãy thử lại.')
      }
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  const invalid = (name) => (errors[name] || (name === 'open' && errors.openPair) ? 'true' : undefined)
  const describedBy = (name, hint) =>
    [errors[name] && `${IDS[name]}-error`, name === 'open' && errors.openPair && `${IDS.close}-error`, hint && `${IDS[name]}-hint`]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="form__error" role="alert">
          {formError}
        </p>
      )}
      <fieldset className="fieldset">
        <legend className="field__label">Giờ mở cửa của studio</legend>
        <div className="form__grid">
          <div className="field">
            <label className="field__label" htmlFor={IDS.open}>
              Giờ mở cửa
            </label>
            <input
              id={IDS.open}
              type="time"
              className="input"
              value={values.open}
              onChange={(e) => change('open', e.target.value)}
              aria-invalid={invalid('open')}
              aria-describedby={describedBy('open')}
            />
            {errors.open && (
              <p className="field__error" id={`${IDS.open}-error`}>
                {errors.open}
              </p>
            )}
          </div>
          <div className="field">
            <label className="field__label" htmlFor={IDS.close}>
              Giờ đóng cửa
            </label>
            <input
              id={IDS.close}
              type="time"
              className="input"
              value={values.close}
              onChange={(e) => change('close', e.target.value)}
              aria-invalid={invalid('close')}
              aria-describedby={describedBy('close')}
            />
            {errors.close && (
              <p className="field__error" id={`${IDS.close}-error`}>
                {errors.close}
              </p>
            )}
          </div>
        </div>
      </fieldset>
      <div className="field">
        <label className="field__label" htmlFor={IDS.hours}>
          Gửi nhắc lịch trước buổi chụp (giờ)
        </label>
        <input
          id={IDS.hours}
          type="number"
          inputMode="numeric"
          min={HOURS_MIN}
          max={HOURS_MAX}
          step="1"
          className="input"
          value={values.hours}
          onChange={(e) => change('hours', e.target.value)}
          aria-invalid={invalid('hours')}
          aria-describedby={describedBy('hours', true)}
        />
        <p className="field__hint" id={`${IDS.hours}-hint`}>
          Số nguyên từ {HOURS_MIN} đến {HOURS_MAX} (7 ngày), tính trước mốc sớm nhất của buổi chụp.
        </p>
        {errors.hours && (
          <p className="field__error" id={`${IDS.hours}-error`}>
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
