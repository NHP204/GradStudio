import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiFetch } from '../api.js'
import AuthImage from '../components/AuthImage.jsx'
import DataState from '../components/DataState.jsx'
import StatusTag from '../components/StatusTag.jsx'
import { formatDate, windowText } from '../format.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G8 — nhân viên được giao thêm ảnh xem trước: GET /api/bookings/:code (06), GET + POST /api/bookings/:code/photos (10).
// Giới hạn theo 10-photos.md: chỉ image/jpeg, image/png; tối đa 5 MB (5 × 1024 × 1024 byte); alt tối đa 200 ký tự.
const TYPES = ['image/jpeg', 'image/png']
const MAX_BYTES = 5 * 1024 * 1024
const ALT_MAX = 200
const NOT_ASSIGNED = 'Bạn không được giao buổi chụp này.'

function errorText(error) {
  return error?.status === 403 ? NOT_ASSIGNED : error?.message
}

export default function StaffPhotos() {
  const { code } = useParams()
  usePageTitle(`Ảnh xem trước ${code}`)
  const booking = useApiData(`/api/bookings/${encodeURIComponent(code)}`)
  const gallery = useApiData(`/api/bookings/${encodeURIComponent(code)}/photos`)

  // Một trạng thái chung cho màn: 403/404 không có Thử lại (thử lại không giúp gì).
  const error = booking.error || gallery.error
  const fatal = error && [403, 404].includes(error.status)
  const state = {
    loading: booking.loading || gallery.loading,
    error: error ? { ...error, message: errorText(error) } : null,
    retry: fatal ? undefined : booking.error ? booking.retry : gallery.retry,
    data: booking.data && gallery.data ? { booking: booking.data.booking, gallery: gallery.data } : null,
  }

  return (
    <section className="page booking-page" aria-labelledby="ph-title">
      <p>
        <Link to="/staff/jobs" className="back-link">
          ← Việc của tôi
        </Link>
      </p>
      <h1 id="ph-title">Ảnh xem trước {code}</h1>
      <DataState {...state} loadingMessage="Đang tải buổi chụp và ảnh…">
        {(data) => (
          <>
            <ShootInfo b={data.booking} />
            <UploadForm
              code={code}
              // 10-photos.md: chỉ tải ảnh khi booking Đã đặt lịch (khác → 409).
              lockedReason={
                data.booking.status === 'Đã đặt lịch'
                  ? ''
                  : `Booking ${data.booking.status} — chỉ thêm ảnh xem trước khi booking Đã đặt lịch.`
              }
              onUploaded={(photo) =>
                gallery.setData((g) => (g ? { ...g, photos: [...(g.photos || []), photo] } : g))
              }
            />
            <Gallery photos={data.gallery.photos || []} />
          </>
        )}
      </DataState>
    </section>
  )
}

function ShootInfo({ b }) {
  return (
    <section className="card booking-section" aria-labelledby="ph-info">
      <h2 id="ph-info">Buổi chụp</h2>
      <dl className="request-card__list">
        <div>
          <dt>Khách</dt>
          <dd>{b.customer?.name}</dd>
        </div>
        <div>
          <dt>Gói</dt>
          <dd>{b.package?.name}</dd>
        </div>
        <div>
          <dt>Ngày</dt>
          <dd>
            <time dateTime={b.date}>{formatDate(b.date)}</time>
          </dd>
        </div>
        {b.makeup && (
          <div>
            <dt>Makeup</dt>
            <dd>{windowText(b.makeup)}</dd>
          </div>
        )}
        <div>
          <dt>Chụp</dt>
          <dd>{windowText(b.shoot)}</dd>
        </div>
        <div>
          <dt>Booking</dt>
          <dd>
            <StatusTag status={b.status} />
          </dd>
        </div>
      </dl>
    </section>
  )
}

function validate(file, alt) {
  const e = {}
  if (!file) e.file = 'Vui lòng chọn một ảnh.'
  else if (!TYPES.includes(file.type)) e.file = `Chỉ nhận ảnh JPG hoặc PNG (tệp đã chọn: ${file.name}).`
  else if (file.size > MAX_BYTES)
    e.file = `Ảnh tối đa 5 MB (tệp đã chọn ${(file.size / 1024 / 1024).toFixed(1).replace('.', ',')} MB).`
  if (alt.trim().length > ALT_MAX) e.alt = `Mô tả tối đa ${ALT_MAX} ký tự (hiện có ${alt.trim().length}).`
  return e
}

function UploadForm({ code, lockedReason, onUploaded }) {
  const [file, setFile] = useState(null)
  const [alt, setAlt] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)
  const fileRef = useRef(null)

  function handleFile(event) {
    const f = event.target.files?.[0] || null
    setFile(f)
    setNotice('')
    // Báo lỗi loại/cỡ ngay khi chọn tệp, không cần chờ bấm gửi.
    setErrors((prev) => ({ ...prev, file: f || submitted ? validate(f, alt).file : undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (pendingRef.current || lockedReason) return
    setSubmitted(true)
    setFormError('')
    setNotice('')
    const clientErrors = validate(file, alt)
    setErrors(clientErrors)
    if (clientErrors.file || clientErrors.alt) {
      document.getElementById(clientErrors.file ? 'ph-file' : 'ph-alt')?.focus()
      return // KHÔNG gửi request
    }
    const form = new FormData()
    form.append('file', file)
    if (alt.trim()) form.append('alt', alt.trim())
    pendingRef.current = true
    setPending(true)
    try {
      // FormData: apiFetch không đặt Content-Type, trình duyệt tự thêm boundary.
      const res = await apiFetch(`/api/bookings/${encodeURIComponent(code)}/photos`, { method: 'POST', body: form })
      onUploaded(res.photo)
      setNotice(`Đã tải lên ảnh ${res.photo.id}.`)
      setFile(null)
      setAlt('')
      setSubmitted(false)
      if (fileRef.current) fileRef.current.value = ''
    } catch (err) {
      // 400 (sai loại theo byte đầu…) và 413 TOO_LARGE đều có fields.file → hiện cạnh ô file (README mục 3, 10-photos.md).
      if ((err.status === 400 || err.status === 413) && (err.fields?.file || err.fields?.alt)) {
        setErrors({ file: err.fields.file, alt: err.fields.alt })
        document.getElementById(err.fields.file ? 'ph-file' : 'ph-alt')?.focus()
      } else {
        setFormError(err.status === 403 ? NOT_ASSIGNED : err.message || 'Không tải được ảnh. Hãy thử lại.')
      }
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return (
    <section className="booking-section" aria-labelledby="ph-upload">
      <h2 id="ph-upload">Thêm ảnh xem trước</h2>
      <form className="card form" onSubmit={handleSubmit} noValidate>
        {lockedReason && (
          <p className="form__reason" id="ph-locked">
            {lockedReason}
          </p>
        )}
        {formError && (
          <p className="form__error" role="alert">
            {formError}
          </p>
        )}
        <div className="field">
          <label className="field__label" htmlFor="ph-file">
            Ảnh xem trước (JPG hoặc PNG, tối đa 5 MB)
          </label>
          <input
            ref={fileRef}
            id="ph-file"
            name="file"
            type="file"
            accept="image/jpeg,image/png"
            disabled={Boolean(lockedReason)}
            className="input input--file"
            onChange={handleFile}
            aria-invalid={errors.file ? 'true' : undefined}
            aria-describedby={errors.file ? 'ph-file-error' : undefined}
          />
          {errors.file && (
            <p className="field__error" id="ph-file-error">
              {errors.file}
            </p>
          )}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="ph-alt">
            Mô tả ảnh (không bắt buộc)
          </label>
          <input
            id="ph-alt"
            name="alt"
            type="text"
            className="input"
            value={alt}
            onChange={(e) => {
              setAlt(e.target.value)
              if (submitted) setErrors((prev) => ({ ...prev, alt: validate(file, e.target.value).alt }))
            }}
            aria-invalid={errors.alt ? 'true' : undefined}
            aria-describedby={errors.alt ? 'ph-alt-error ph-alt-hint' : 'ph-alt-hint'}
          />
          <p className="field__hint" id="ph-alt-hint">
            Tối đa {ALT_MAX} ký tự, dùng làm chữ thay thế cho ảnh.
          </p>
          {errors.alt && (
            <p className="field__error" id="ph-alt-error">
              {errors.alt}
            </p>
          )}
        </div>
        <div className="form__actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={pending || Boolean(lockedReason)}
            aria-describedby={lockedReason ? 'ph-locked' : undefined}
          >
            {pending ? 'Đang tải lên…' : 'Tải ảnh lên'}
          </button>
          <p className="form__status" role="status">
            {notice}
          </p>
        </div>
      </form>
    </section>
  )
}

function Gallery({ photos }) {
  return (
    <section className="booking-section" aria-labelledby="ph-list">
      <h2 id="ph-list">Ảnh đã có ({photos.length} ảnh)</h2>
      {photos.length === 0 ? (
        <p className="state state--empty">Chưa có ảnh xem trước.</p>
      ) : (
        <ul className="photo-grid">
          {photos.map((p) => (
            <li key={p.id}>
              <figure className="photo">
                <AuthImage src={p.url} alt={p.alt} width="400" height="300" />
                <figcaption>{p.id}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
