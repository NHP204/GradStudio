import { useRef, useState } from 'react'
import { apiFetch } from '../../api.js'
import { formatDate, fromMinutes, isRealDate, toMinutes, windowText } from '../../format.js'

// Kiểm tra trùng (G5): POST /api/schedule/check với body *slot* (04-schedule.md);
// mỗi giờ gợi ý / kết quả không trùng có nút đề xuất → POST /api/conversations/:id/proposals (05-proposals.md).
const FIELDS = ['date', 'shootStart', 'packageId', 'extras', 'makeupStaffId', 'photographerId', 'roomId']
const TIME_RE = /^([01]\d|2[0-3]):(00|30)$/

// Giờ mở cửa (ngày thường / cuối tuần) do máy chủ kiểm: ngoài giờ là clash kèm câu lý do (04-schedule.md, C4),
// không phải lỗi của ô nhập — client không tự chặn.
function validate(v, { packages }) {
  const e = {}
  const pkg = packages.find((p) => p.id === v.packageId)
  const hasMakeup = v.extras.includes('makeup')
  if (!v.date) e.date = 'Vui lòng chọn ngày.'
  else if (!isRealDate(v.date)) e.date = 'Ngày không hợp lệ.'
  if (!v.shootStart) e.shootStart = 'Vui lòng chọn giờ bắt đầu chụp.'
  else if (!TIME_RE.test(v.shootStart)) e.shootStart = 'Giờ dạng HH:MM, phút là 00 hoặc 30.'
  if (!pkg) e.packageId = 'Vui lòng chọn gói.'
  if (hasMakeup && !v.makeupStaffId) e.makeupStaffId = 'Có makeup thì chọn một thợ makeup.'
  if (!v.photographerId) e.photographerId = 'Vui lòng chọn thợ chụp.'
  if (!v.roomId) e.roomId = 'Vui lòng chọn phòng.'
  return e
}

/** Giá trị form → body *slot* của hợp đồng. */
function toSlot(v) {
  const hasMakeup = v.extras.includes('makeup')
  return {
    date: v.date,
    shootStart: v.shootStart,
    packageId: v.packageId,
    extras: v.extras,
    staffIds: hasMakeup ? [v.makeupStaffId, v.photographerId] : [v.photographerId],
    roomId: v.roomId,
  }
}

/** Lỗi 400 theo tên trường của body → ô của form (staffIds thuộc ô thợ makeup/thợ chụp). */
function fieldErrorsFrom(apiFields, values) {
  const e = {}
  for (const f of ['date', 'shootStart', 'packageId', 'extras', 'roomId']) if (apiFields[f]) e[f] = apiFields[f]
  if (apiFields.staffIds) {
    if (values.extras.includes('makeup')) e.makeupStaffId = apiFields.staffIds
    e.photographerId = apiFields.staffIds
  }
  return e
}

export default function ScheduleCheck({
  conversationId,
  catalogue,
  schedule,
  defaults,
  blockedReason = '',
  onChecked,
  onProposed,
}) {
  const packages = (catalogue.services || []).flatMap((s) => s.packages || [])
  const extras = catalogue.extras || []
  const makeupStaff = schedule.staff.filter((s) => s.skill === 'makeup')
  const photographers = schedule.staff.filter((s) => s.skill === 'photographer')
  const staffName = Object.fromEntries(schedule.staff.map((s) => [s.id, s.name]))
  const roomName = Object.fromEntries(schedule.rooms.map((r) => [r.id, r.name]))

  const [values, setValues] = useState(() => ({
    date: defaults.date || '',
    shootStart: defaults.shootStart || '',
    packageId: packages.some((p) => p.id === defaults.packageId) ? defaults.packageId : '',
    extras: (defaults.extras || []).filter((x) => extras.some((e) => e.id === x)),
    makeupStaffId: '',
    photographerId: '',
    roomId: '',
  }))
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [checking, setChecking] = useState(false)
  const [formError, setFormError] = useState('')
  // result: { slot, clash, reasons, suggestions } của lần kiểm tra cuối (slot = body đã gửi)
  const [result, setResult] = useState(null)
  const [proposing, setProposing] = useState(null) // shootStart đang gửi đề xuất
  const [proposeError, setProposeError] = useState(null) // { message, reasons, suggestions }
  const [proposedNotice, setProposedNotice] = useState('')
  const checkingRef = useRef(false)
  const proposingRef = useRef(false)

  const ctx = { packages }
  const hasMakeup = values.extras.includes('makeup')

  function update(next) {
    setValues(next)
    if (submitted) setErrors(validate(next, ctx))
  }

  function handleChange(event) {
    update({ ...values, [event.target.name]: event.target.value })
  }

  function handleExtra(event) {
    const { value, checked } = event.target
    const set = new Set(values.extras)
    if (checked) set.add(value)
    else set.delete(value)
    const next = { ...values, extras: extras.map((x) => x.id).filter((id) => set.has(id)) }
    if (!set.has('makeup')) next.makeupStaffId = ''
    update(next)
  }

  async function handleCheck(event) {
    event.preventDefault()
    if (checkingRef.current) return
    setSubmitted(true)
    setFormError('')
    const clientErrors = validate(values, ctx)
    setErrors(clientErrors)
    const first = FIELDS.find((f) => clientErrors[f])
    if (first) {
      document.getElementById(`chk-${first}`)?.focus()
      return
    }
    const slot = toSlot(values)
    checkingRef.current = true
    setChecking(true)
    setProposeError(null)
    setProposedNotice('')
    try {
      const res = await apiFetch('/api/schedule/check', { method: 'POST', body: slot })
      setResult({ slot, clash: res.clash, reasons: res.reasons || [], suggestions: res.suggestions || [] })
      onChecked?.(slot.date)
    } catch (err) {
      setResult(null)
      const fieldErrors = err.status === 400 ? fieldErrorsFrom(err.fields || {}, values) : {}
      const firstApi = FIELDS.find((f) => fieldErrors[f])
      if (firstApi) {
        setErrors(fieldErrors)
        document.getElementById(`chk-${firstApi}`)?.focus()
      } else {
        setFormError(err.message || 'Không kiểm tra được. Hãy thử lại.')
      }
    } finally {
      checkingRef.current = false
      setChecking(false)
    }
  }

  async function propose(slot) {
    if (proposingRef.current) return
    proposingRef.current = true
    setProposing(slot.shootStart)
    setProposeError(null)
    setProposedNotice('')
    try {
      const res = await apiFetch(`/api/conversations/${encodeURIComponent(conversationId)}/proposals`, {
        method: 'POST',
        body: slot,
      })
      setProposedNotice(
        `Đã gửi đề xuất ${res.proposal.shootStart} ngày ${formatDate(res.proposal.date)} vào chat. Chờ khách trả lời.`,
      )
      onProposed?.(res)
    } catch (err) {
      setProposeError({
        message: err.message || 'Không gửi được đề xuất. Hãy thử lại.',
        reasons: err.reasons || [],
        suggestions: err.suggestions || [],
        slot,
      })
    } finally {
      proposingRef.current = false
      setProposing(null)
    }
  }

  function describedBy(name, hint) {
    const ids = [errors[name] && `chk-${name}-error`, hint && `chk-${name}-hint`].filter(Boolean)
    return ids.length ? ids.join(' ') : undefined
  }

  function fieldError(name) {
    return errors[name] ? (
      <p className="field__error" id={`chk-${name}-error`}>
        {errors[name]}
      </p>
    ) : null
  }

  /** Điền giờ gợi ý (và ngày) vào form để kiểm tra lại hoặc đề xuất. */
  function applySuggestion(slot, shootStart) {
    update({ ...values, date: slot.date, shootStart })
    setResult(null)
    setProposeError(null)
    document.getElementById('chk-shootStart')?.focus()
  }

  function proposeButton(slot, id) {
    const reasonId = `${id}-reason`
    return (
      <div className="propose">
        <button
          type="button"
          className="btn btn--primary"
          disabled={Boolean(blockedReason) || proposing !== null}
          aria-describedby={blockedReason ? reasonId : undefined}
          onClick={() => propose(slot)}
        >
          {proposing === slot.shootStart ? 'Đang gửi đề xuất…' : 'Đề xuất giờ này cho khách'}
        </button>
        {blockedReason && (
          <p className="form__reason" id={reasonId}>
            {blockedReason}
          </p>
        )}
      </div>
    )
  }

  /** Mô tả slot đã kiểm tra (không trùng) bằng chữ, từ giá trị đã gửi và thời lượng gói. */
  function slotText(slot) {
    const pkg = packages.find((p) => p.id === slot.packageId)
    const start = toMinutes(slot.shootStart)
    const parts = []
    if (slot.extras.includes('makeup'))
      parts.push(
        `makeup ${fromMinutes(start - 60)}–${slot.shootStart} · ${staffName[slot.staffIds[0]] || slot.staffIds[0]}`,
      )
    parts.push(
      `chụp ${slot.shootStart}–${pkg ? fromMinutes(start + pkg.durationMinutes) : '?'} · ${staffName[slot.staffIds[slot.staffIds.length - 1]]} · ${roomName[slot.roomId] || slot.roomId}`,
    )
    return parts.join('; ')
  }

  function suggestionList(baseSlot, suggestions, idPrefix) {
    if (!suggestions.length) return <p>Không còn giờ trống cùng nhân viên và phòng trong ngày này.</p>
    return (
      <ul className="suggestions">
        {suggestions.map((s) => (
          <li key={s.shootStart} className="suggestion">
            <p>
              <strong>{s.shootStart}</strong>
              {s.makeup && <> — makeup {windowText(s.makeup)}</>}
              {'; '}chụp {windowText(s.shoot)}
            </p>
            <p>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => applySuggestion(baseSlot, s.shootStart)}
              >
                Điền giờ {s.shootStart} vào form
              </button>
            </p>
            {proposeButton({ ...baseSlot, shootStart: s.shootStart }, `${idPrefix}-${s.shootStart.replace(':', '')}`)}
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="schedule-check">
      <form className="card form" onSubmit={handleCheck} noValidate>
        {formError && (
          <p className="form__error" role="alert">
            {formError}
          </p>
        )}
        <div className="form__grid">
          <div className="field">
            <label className="field__label" htmlFor="chk-date">
              Ngày
            </label>
            <input
              id="chk-date"
              name="date"
              type="date"
              className="input"
              value={values.date}
              onChange={handleChange}
              aria-invalid={errors.date ? 'true' : undefined}
              aria-describedby={describedBy('date')}
            />
            {fieldError('date')}
          </div>
          <div className="field">
            <label className="field__label" htmlFor="chk-shootStart">
              Giờ bắt đầu chụp
            </label>
            <input
              id="chk-shootStart"
              name="shootStart"
              type="time"
              step="1800"
              className="input"
              value={values.shootStart}
              onChange={handleChange}
              aria-invalid={errors.shootStart ? 'true' : undefined}
              aria-describedby={describedBy('shootStart', true)}
            />
            <p className="field__hint" id="chk-shootStart-hint">
              Phút 00 hoặc 30. Giờ mở cửa của ngày đó (ngày thường / cuối tuần) do hệ thống kiểm khi bấm kiểm tra.
            </p>
            {fieldError('shootStart')}
          </div>
          <div className="field field--wide">
            <label className="field__label" htmlFor="chk-packageId">
              Gói
            </label>
            <select
              id="chk-packageId"
              name="packageId"
              className="input"
              value={values.packageId}
              onChange={handleChange}
              aria-invalid={errors.packageId ? 'true' : undefined}
              aria-describedby={describedBy('packageId')}
            >
              <option value="">Chọn gói</option>
              {(catalogue.services || []).map((s) => (
                <optgroup key={s.id} label={s.name}>
                  {(s.packages || []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            {fieldError('packageId')}
          </div>
        </div>

        {extras.length > 0 && (
          <fieldset
            id="chk-extras"
            className="fieldset"
            aria-describedby={errors.extras ? 'chk-extras-error' : undefined}
          >
            <legend className="field__label">Dịch vụ thêm</legend>
            {extras.map((x) => (
              <div key={x.id} className="check">
                <input
                  id={`chk-extra-${x.id}`}
                  type="checkbox"
                  name="extras"
                  value={x.id}
                  checked={values.extras.includes(x.id)}
                  onChange={handleExtra}
                />
                <label htmlFor={`chk-extra-${x.id}`}>{x.name}</label>
              </div>
            ))}
            {fieldError('extras')}
          </fieldset>
        )}

        <div className="form__grid">
          <div className="field">
            <label className="field__label" htmlFor="chk-makeupStaffId">
              Thợ makeup
            </label>
            <select
              id="chk-makeupStaffId"
              name="makeupStaffId"
              className="input"
              value={values.makeupStaffId}
              onChange={handleChange}
              disabled={!hasMakeup}
              aria-invalid={errors.makeupStaffId ? 'true' : undefined}
              aria-describedby={describedBy('makeupStaffId', true)}
            >
              <option value="">{hasMakeup ? 'Chọn thợ makeup' : 'Không cần'}</option>
              {makeupStaff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <p className="field__hint" id="chk-makeupStaffId-hint">
              {hasMakeup ? 'Makeup 60 phút ngay trước giờ chụp.' : 'Chỉ cần khi chọn dịch vụ thêm Makeup.'}
            </p>
            {fieldError('makeupStaffId')}
          </div>
          <div className="field">
            <label className="field__label" htmlFor="chk-photographerId">
              Thợ chụp
            </label>
            <select
              id="chk-photographerId"
              name="photographerId"
              className="input"
              value={values.photographerId}
              onChange={handleChange}
              aria-invalid={errors.photographerId ? 'true' : undefined}
              aria-describedby={describedBy('photographerId')}
            >
              <option value="">Chọn thợ chụp</option>
              {photographers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            {fieldError('photographerId')}
          </div>
          <div className="field">
            <label className="field__label" htmlFor="chk-roomId">
              Phòng
            </label>
            <select
              id="chk-roomId"
              name="roomId"
              className="input"
              value={values.roomId}
              onChange={handleChange}
              aria-invalid={errors.roomId ? 'true' : undefined}
              aria-describedby={describedBy('roomId')}
            >
              <option value="">Chọn phòng</option>
              {schedule.rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            {fieldError('roomId')}
          </div>
        </div>

        <div className="form__actions">
          <button type="submit" className="btn btn--primary" disabled={checking}>
            {checking ? 'Đang kiểm tra…' : 'Kiểm tra trùng lịch'}
          </button>
        </div>
      </form>

      {/* Kết quả bằng chữ trong vùng aria-live (không chỉ tô màu). */}
      <div className="check-result" aria-live="polite">
        {result && (
          <div className={`card check-result__box check-result__box--${result.clash ? 'clash' : 'free'}`}>
            <h3>
              {result.clash ? 'Không dùng được giờ này' : 'Không trùng'}: {result.slot.shootStart} ngày{' '}
              {formatDate(result.slot.date)}
            </h3>
            {result.clash ? (
              <>
                <p className="check-result__label">Lý do:</p>
                <ul className="reasons">
                  {result.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <p className="check-result__label">Giờ trống gợi ý (cùng nhân viên và phòng):</p>
                {suggestionList(result.slot, result.suggestions, 'sug')}
              </>
            ) : (
              <>
                <p>Mọi người và phòng đều trống: {slotText(result.slot)}.</p>
                {proposeButton(result.slot, 'free')}
              </>
            )}
          </div>
        )}
        {proposeError && (
          <div className="card check-result__box check-result__box--clash" role="alert">
            <p className="form__error">{proposeError.message}</p>
            {proposeError.reasons.length > 0 && (
              <>
                <p className="check-result__label">Lý do:</p>
                <ul className="reasons">
                  {proposeError.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <p className="check-result__label">Giờ trống gợi ý:</p>
                {suggestionList(proposeError.slot, proposeError.suggestions, 'err')}
              </>
            )}
          </div>
        )}
        {proposedNotice && <p className="notice">{proposedNotice}</p>}
      </div>
    </div>
  )
}
