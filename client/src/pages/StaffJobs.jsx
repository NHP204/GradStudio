import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../api.js'
import DataState from '../components/DataState.jsx'
import StatusTag from '../components/StatusTag.jsx'
import { formatDate } from '../format.js'
import { JOB_STATUSES } from '../statuses.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G8 — việc của nhân viên (trang chủ của staff): GET /api/jobs, đổi trạng thái PATCH /api/jobs/:id (09-jobs.md).
// Trạng thái việc không đổi trạng thái booking (PO #2): màn này không nói gì về trạng thái booking.
export default function StaffJobs() {
  usePageTitle('Việc của tôi')
  const jobs = useApiData('/api/jobs')

  function replaceJob(job) {
    jobs.setData((d) => (d?.jobs ? { jobs: d.jobs.map((j) => (j.id === job.id ? job : j)) } : d))
  }

  return (
    <section className="page" aria-labelledby="jobs-title">
      <h1 id="jobs-title">Việc của tôi</h1>
      <p className="page__lead">Việc được giao cho bạn, nhóm theo ngày và xếp theo giờ.</p>
      <DataState
        {...jobs}
        loadingMessage="Đang tải việc được giao…"
        isEmpty={(d) => !d?.jobs?.length}
        emptyMessage="Bạn chưa có việc nào được giao."
      >
        {(data) => <JobGroups jobs={data.jobs} onSaved={replaceJob} />}
      </DataState>
    </section>
  )
}

/** Nhóm theo ngày (sớm trước), trong ngày xếp theo giờ bắt đầu; việc chưa có ngày (Chỉnh ảnh) ở cuối. */
function groupByDate(jobs) {
  const groups = new Map()
  for (const j of jobs) {
    const key = j.date || ''
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(j)
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a === '' ? 1 : b === '' ? -1 : a.localeCompare(b)))
    .map(([date, list]) => [
      date,
      [...list].sort((x, y) => (x.start || '99:99').localeCompare(y.start || '99:99') || x.bookingCode.localeCompare(y.bookingCode)),
    ])
}

function JobGroups({ jobs, onSaved }) {
  return (
    <div className="job-groups">
      {groupByDate(jobs).map(([date, list]) => (
        <section key={date || 'no-date'} className="job-group" aria-labelledby={`jg-${date || 'none'}`}>
          <h2 id={`jg-${date || 'none'}`}>
            {date ? <time dateTime={date}>{formatDate(date)}</time> : 'Chưa có ngày — làm sau khi khách chọn ảnh'}
          </h2>
          <ul className="job-list">
            {list.map((job) => (
              <li key={job.id}>
                <JobCard job={job} onSaved={onSaved} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function JobCard({ job, onSaved }) {
  const [status, setStatus] = useState(job.status)
  const [statusFor, setStatusFor] = useState(job.status)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)
  // Việc được cập nhật từ câu trả lời API → ô chọn theo trạng thái mới.
  if (statusFor !== job.status) {
    setStatusFor(job.status)
    setStatus(job.status)
  }

  const selectId = `job-${job.id}-status`
  const errorId = `${selectId}-error`
  const canUpload = job.kind === 'Chụp ảnh' || job.kind === 'Chỉnh ảnh'

  async function handleSubmit(event) {
    event.preventDefault()
    if (pendingRef.current) return
    setFormError('')
    setNotice('')
    if (!JOB_STATUSES.includes(status)) {
      setError('Chọn Chưa bắt đầu, Đang làm hoặc Hoàn thành.')
      document.getElementById(selectId)?.focus()
      return
    }
    setError('')
    pendingRef.current = true
    setPending(true)
    try {
      const res = await apiFetch(`/api/jobs/${encodeURIComponent(job.id)}`, { method: 'PATCH', body: { status } })
      onSaved(res.job)
      setNotice(`Đã lưu: ${res.job.status}.`)
    } catch (err) {
      if (err.status === 400 && err.fields?.status) {
        setError(err.fields.status)
        document.getElementById(selectId)?.focus()
      } else {
        setFormError(err.message || 'Không lưu được. Hãy thử lại.')
      }
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return (
    <article className="card job" aria-labelledby={`job-${job.id}-title`}>
      <div className="job__head">
        <h3 id={`job-${job.id}-title`}>
          {job.kind} · {job.bookingCode}
        </h3>
        <StatusTag status={job.status} />
      </div>
      <dl className="request-card__list">
        <div>
          <dt>Ngày</dt>
          <dd>{job.date ? <time dateTime={job.date}>{formatDate(job.date)}</time> : 'Sau khi khách chọn ảnh'}</dd>
        </div>
        <div>
          <dt>Giờ</dt>
          <dd>{job.start && job.end ? `${job.start}–${job.end}` : '—'}</dd>
        </div>
        <div>
          <dt>Nơi</dt>
          <dd>{job.place || '—'}</dd>
        </div>
        <div>
          <dt>Khách</dt>
          <dd>{job.customer?.name}</dd>
        </div>
        <div>
          <dt>Mã booking</dt>
          <dd>{job.bookingCode}</dd>
        </div>
      </dl>
      {job.note && <p className="job__note">{job.note}</p>}

      <form className="job__form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="form__error" role="alert">
            {formError}
          </p>
        )}
        <div className="field">
          <label className="field__label" htmlFor={selectId}>
            Trạng thái
          </label>
          <select
            id={selectId}
            className="input"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setNotice('')
            }}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? errorId : undefined}
          >
            {JOB_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {error && (
            <p className="field__error" id={errorId}>
              {error}
            </p>
          )}
        </div>
        <div className="form__actions">
          <button type="submit" className="btn btn--primary" disabled={pending}>
            {pending ? 'Đang lưu…' : 'Lưu'}
          </button>
          <p className="form__status" role="status">
            {notice}
          </p>
        </div>
      </form>

      {canUpload && (
        <p>
          <Link to={`/staff/bookings/${encodeURIComponent(job.bookingCode)}/photos`} className="btn btn--outline">
            Thêm ảnh xem trước
          </Link>
        </p>
      )}
    </article>
  )
}
