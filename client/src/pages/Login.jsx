import { useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import { homeFor } from '../auth/roles.js'
import { usePageTitle } from '../usePageTitle.js'

// Giới hạn theo docs/api/01-auth.md, POST /api/auth/login.
const EMAIL_MAX = 254
const PASSWORD_MAX = 128
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate({ email, password }) {
  const errors = {}
  const e = email.trim()
  if (!e) errors.email = 'Vui lòng nhập email.'
  else if (e.length > EMAIL_MAX) errors.email = `Email tối đa ${EMAIL_MAX} ký tự.`
  else if (!EMAIL_RE.test(e)) errors.email = 'Email không đúng định dạng, ví dụ linh@gradstudio.test.'
  if (!password) errors.password = 'Vui lòng nhập mật khẩu.'
  else if (password.length > PASSWORD_MAX) errors.password = `Mật khẩu tối đa ${PASSWORD_MAX} ký tự.`
  return errors
}

/** Chỉ quay lại đường dẫn nội bộ của app (chặn //host và URL tuyệt đối). */
function safeNext(next) {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/login')) return null
  return next
}

const FIELDS = ['email', 'password']

function focusField(name) {
  document.getElementById(`login-${name}`)?.focus()
}

export default function Login() {
  usePageTitle('Đăng nhập')
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  // RequireRole gửi kèm khi phiên vừa bị máy chủ từ chối (401): "Phiên đăng nhập đã hết hạn…".
  const location = useLocation()
  const notice = typeof location.state?.notice === 'string' ? location.state.notice : ''

  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)

  // Đã đăng nhập (ví dụ bấm Back về /login) → về trang của vai trò.
  if (user && !pending) return <Navigate to={next || homeFor(user.role)} replace />

  function handleChange(event) {
    const { name, value } = event.target
    const nextValues = { ...values, [name]: value }
    setValues(nextValues)
    // Từ lần gửi đầu, kiểm tra lại ngay khi người dùng sửa.
    if (submitted) {
      const clientErrors = validate(nextValues)
      setErrors((prev) => ({ ...prev, [name]: clientErrors[name] }))
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (pendingRef.current) return
    setSubmitted(true)
    setFormError('')

    const clientErrors = validate(values)
    setErrors(clientErrors)
    const firstInvalid = FIELDS.find((f) => clientErrors[f])
    if (firstInvalid) {
      focusField(firstInvalid)
      return
    }

    pendingRef.current = true
    setPending(true)
    try {
      const signedIn = await login(values.email.trim(), values.password)
      navigate(next || homeFor(signedIn.role), { replace: true })
    } catch (err) {
      pendingRef.current = false
      setPending(false)
      if (err.status === 400 && err.fields && Object.keys(err.fields).length > 0) {
        const apiErrors = {}
        for (const f of FIELDS) if (err.fields[f]) apiErrors[f] = err.fields[f]
        setErrors(apiErrors)
        const first = FIELDS.find((f) => apiErrors[f])
        if (first) focusField(first)
        else setFormError(err.message)
      } else if (err.status === 401) {
        setFormError('Email hoặc mật khẩu không đúng.')
      } else {
        setFormError(err.message || 'Không đăng nhập được. Hãy thử lại.')
      }
    }
  }

  function describedBy(name) {
    return errors[name] ? `login-${name}-error` : undefined
  }

  return (
    <section className="page page--narrow">
      <h1>Đăng nhập</h1>
      <p className="page__lead">Đăng nhập để chat với studio, xem lịch chụp và chọn ảnh.</p>
      {notice && !formError && (
        <p className="notice" role="alert">
          {notice}
        </p>
      )}

      <form className="card form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="form__error" role="alert">
            {formError}
          </p>
        )}

        <div className="field">
          <label className="field__label" htmlFor="login-email">
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            className="input"
            autoComplete="email"
            inputMode="email"
            value={values.email}
            onChange={handleChange}
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={describedBy('email')}
          />
          {errors.email && (
            <p className="field__error" id="login-email-error">
              {errors.email}
            </p>
          )}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="login-password">
            Mật khẩu
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            className="input"
            autoComplete="current-password"
            value={values.password}
            onChange={handleChange}
            aria-invalid={errors.password ? 'true' : undefined}
            aria-describedby={describedBy('password')}
          />
          {errors.password && (
            <p className="field__error" id="login-password-error">
              {errors.password}
            </p>
          )}
        </div>

        <div className="form__actions">
          <button type="submit" className="btn btn--primary btn--block" disabled={pending}>
            {pending ? 'Đang đăng nhập…' : 'Đăng nhập'}
          </button>
        </div>
      </form>
    </section>
  )
}
