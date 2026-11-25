import { useState } from 'react'
import { formatDate, isRealDate } from '../../format.js'
import DataState from '../DataState.jsx'

/**
 * Lịch tài nguyên (G5): GET /api/schedule?date=… (04-schedule.md).
 * <table> có <caption>; hàng là nhân viên / phòng; mỗi khung bận ghi đủ chữ "08:00–12:00 Makeup Kỷ yếu 12A3 · GS-1023"
 * (không cắt chữ, không chỉ tô màu). Bảng nằm trong khung cuộn ngang riêng khi màn hẹp; chữ xuống dòng.
 */
export default function ResourceCalendar({ date, onDateChange, schedule }) {
  const [draft, setDraft] = useState(date)
  const [draftFor, setDraftFor] = useState(date)
  const [error, setError] = useState('')
  // Ngày xem đổi từ bên ngoài (sau một lần kiểm tra trùng) → ô chọn ngày theo.
  if (draftFor !== date) {
    setDraftFor(date)
    setDraft(date)
    setError('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!isRealDate(draft)) {
      setError('Vui lòng chọn một ngày có thật.')
      document.getElementById('cal-date')?.focus()
      return
    }
    setError('')
    onDateChange(draft)
  }

  return (
    <div className="calendar">
      <form className="calendar__form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="field__label" htmlFor="cal-date">
            Ngày xem lịch
          </label>
          <input
            id="cal-date"
            type="date"
            className="input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? 'cal-date-error' : undefined}
          />
          {error && (
            <p className="field__error" id="cal-date-error">
              {error}
            </p>
          )}
        </div>
        <button type="submit" className="btn btn--outline">
          Xem lịch
        </button>
      </form>

      <DataState
        {...schedule}
        loadingMessage="Đang tải lịch tài nguyên…"
        isEmpty={(d) => !d?.staff?.length && !d?.rooms?.length}
        emptyMessage="Chưa có nhân viên hay phòng nào trong lịch."
      >
        {(data) => <ScheduleTable data={data} />}
      </DataState>
    </div>
  )
}

function ScheduleTable({ data }) {
  const rows = [
    ...data.staff.map((s) => ({ id: s.id, name: s.name, kind: s.skillName, busy: s.busy || [] })),
    ...data.rooms.map((r) => ({ id: r.id, name: r.name, kind: 'Phòng', busy: r.busy || [] })),
  ]
  const captionId = 'cal-caption'
  return (
    <div className="table-scroll" role="region" aria-labelledby={captionId} tabIndex={0}>
      <table className="schedule-table">
        <caption id={captionId}>
          Lịch bận ngày {formatDate(data.date)}
          {data.openingHours && ` · giờ mở cửa ${data.openingHours.open}–${data.openingHours.close}`}
        </caption>
        <thead>
          <tr>
            <th scope="col">Nhân viên / phòng</th>
            <th scope="col">Việc</th>
            <th scope="col">Khung bận</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <th scope="row">{r.name}</th>
              <td>{r.kind}</td>
              <td>
                {r.busy.length === 0 ? (
                  <span className="schedule-table__free">Trống cả ngày</span>
                ) : (
                  <ul className="busy-list">
                    {r.busy.map((b) => (
                      <li key={`${b.start}-${b.end}-${b.label}`} className="busy">
                        <span className="busy__time">
                          {b.start}–{b.end}
                        </span>{' '}
                        <span className="busy__label">{b.label}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
