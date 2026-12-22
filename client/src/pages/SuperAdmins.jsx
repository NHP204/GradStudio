import { useRef, useState } from 'react'
import DataState from '../components/DataState.jsx'
import { apiFetch } from '../api.js'
import { formatDateTime, initialOf } from '../format.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G11 — Superadmin xem và tạo tài khoản Admin: GET /api/admins, POST /api/admins (11-admin.md).
// Không có sửa, xoá, khoá (PO #1).
export default function SuperAdmins() {
  usePageTitle('Tài khoản Admin')
  const admins = useApiData('/api/admins')

  return (
    <section className="page" aria-labelledby="sa-title">
      <h1 id="sa-title">Tài khoản Admin</h1>
      <p className="page__lead">
        Superadmin chỉ xem danh sách và tạo tài khoản Admin; không sửa, xoá hay khoá tài khoản.
      </p>

      <div className="admin-layout">
        <section className="booking-section" aria-labelledby="sa-list">
          <h2 id="sa-list">Danh sách Admin</h2>
          <DataState
            {...admins}
            loadingMessage="Đang tải tài khoản Admin…"
            isEmpty={(d) => !d?.admins?.length}
            emptyMessage="Chưa có tài khoản Admin nào."
          >
            {(data) => (
              <ul className="conv-list">
                {data.admins.map((a) => (
                  <li key={a.id} className="card admin-item">
                    <span className="conv__avatar" aria-hidden="true">
                      {initialOf(a.name)}
                    </span>
                    <div className="admin-item__main">
                      <p className="admin-item__name">{a.name}</p>
                      <p className="break-all">{a.email}</p>
                      <p className="field__hint">
                        Tạo lúc <time dateTime={a.createdAt}>{formatDateTime(a.createdAt)}</time>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </DataState>
        </section>

        <CreateAdmin onCreated={(admin) => admins.setData((d) => ({ admins: [...(d?.admins || []), admin] }))} />
      </div>
    </section>
  )
}

// Giới hạn theo POST /api/admins.
const NAME_MAX = 100
const EMAIL_MAX = 254
const PW_MIN = 8
const PW_MAX = 128
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const FIELDS = ['name', 'email', 'password']
const EMPTY = { name: '', email: '', password: '' }

function validate(v) {
  const e = {}
  const name = v.name.trim()
  const email = v.email.trim()
  if (!name) e.name = 'Vui lòng nhập họ tên.'
  else if (name.length > NAME_MAX) e.name = `Họ tên tối đa ${NAME_MAX} ký tự.`
  if (!email) e.email = 'Vui lòng nhập email.'
  else if (email.length > EMAIL_MAX) e.email = `Email tối đa ${EMAIL_MAX} ký tự.`
  else if (!EMAIL_RE.test(email)) e.email = 'Email không đúng định dạng, ví dụ quan@gradstudio.test.'
  if (!v.password) e.password = 'Vui lòng nhập mật khẩu.'
  else if (v.password.length < PW_MIN) e.password = `Mật khẩu tối thiểu ${PW_MIN} ký tự.`
  else if (v.password.length > PW_MAX) e.password = `Mật khẩu tối đa ${PW_MAX} ký tự.`
  return e
}

function CreateAdmin({ onCreated }) {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)

  function handleChange(event) {
    const next = { ...values, [event.target.name]: event.target.value }
    setValues(next)
    setNotice('')
    if (submitted) setErrors((prev) => ({ ...prev, [event.target.name]: validate(next)[event.target.name] }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (pendingRef.current) return
    setSubmitted(true)
    setFormError('')
    setNotice('')
    const e = validate(values)
    setErrors(e)
    const first = FIELDS.find((f) => e[f])
    if (first) {
      document.getElementById(`na-${first}`)?.focus()
      return
    }
    pendingRef.current = true
    setPending(true)
    try {
      const res = await apiFetch('/api/admins', {
        method: 'POST',
        body: { name: values.name.trim(), email: values.email.trim(), password: values.password },
      })
      onCreated(res.admin)
      setValues(EMPTY)
      setErrors({})
      setSubmitted(false)
      setNotice(`Đã tạo tài khoản Admin ${res.admin.name} (${res.admin.email}).`)
    } catch (err) {
      if (err.status === 409) {
        setErrors({ email: err.message || 'Email đã có tài khoản.' })
        document.getElementById('na-email')?.focus()
      } else if (err.status === 400 && FIELDS.some((f) => err.fields?.[f])) {
        const apiErrors = {}
        for (const f of FIELDS) if (err.fields[f]) apiErrors[f] = err.fields[f]
        setErrors(apiErrors)
        document.getElementById(`na-${FIELDS.find((f) => apiErrors[f])}`)?.focus()
      } else {
        setFormError(err.message || 'Không tạo được tài khoản. Hãy thử lại.')
      }
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  function field(name, label, props, hint) {
    const errId = `na-${name}-error`
    const hintId = hint ? `na-${name}-hint` : null
    const describedBy = [errors[name] && errId, hintId].filter(Boolean).join(' ') || undefined
    return (
      <div className="field">
        <label className="field__label" htmlFor={`na-${name}`}>
          {label}
        </label>
        <input
          id={`na-${name}`}
          name={name}
          className="input"
          value={values[name]}
          onChange={handleChange}
          aria-invalid={errors[name] ? 'true' : undefined}
          aria-describedby={describedBy}
          {...props}
        />
        {hint && (
          <p className="field__hint" id={hintId}>
            {hint}
          </p>
        )}
        {errors[name] && (
          <p className="field__error" id={errId}>
            {errors[name]}
          </p>
        )}
      </div>
    )
  }

  return (
    <section className="booking-section" aria-labelledby="sa-create">
      <h2 id="sa-create">Tạo tài khoản Admin</h2>
      <form className="card form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="form__error" role="alert">
            {formError}
          </p>
        )}
        {field('name', 'Họ tên', { type: 'text', autoComplete: 'off' }, `1–${NAME_MAX} ký tự.`)}
        {field('email', 'Email', { type: 'email', autoComplete: 'off', inputMode: 'email' })}
        {field(
          'password',
          'Mật khẩu',
          { type: 'password', autoComplete: 'new-password' },
          `Tối thiểu ${PW_MIN} ký tự.`,
        )}
        <div className="form__actions">
          <button type="submit" className="btn btn--primary" disabled={pending}>
            {pending ? 'Đang tạo…' : 'Tạo tài khoản Admin'}
          </button>
        </div>
        <p className="form__status" aria-live="polite">
          {notice}
        </p>
      </form>
    </section>
  )
}
