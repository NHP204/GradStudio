import { useEffect, useRef, useState } from 'react'
import { apiFetchBlob } from '../api.js'

/**
 * Ảnh của booking (photo.url = /api/bookings/:code/photos/:photoId/file, 10-photos.md): endpoint cần
 * Authorization: Bearer, nên <img src> không tự gửi được token. Tải bằng apiFetchBlob (có token, 401 → hết phiên)
 * → object URL → <img>. Chỉ tải khi ảnh sắp vào màn hình (IntersectionObserver); rời màn hoặc đổi src thì huỷ
 * request và thu hồi URL (URL.revokeObjectURL).
 * Ba trạng thái: đang tải (khung giữ chỗ), lỗi (chữ + Thử lại nếu retryable), có ảnh.
 * retryable = false khi ảnh nằm trong <label> (nút không được nằm trong label).
 */
export default function AuthImage({ src, alt, width, height, className, retryable = true }) {
  const boxRef = useRef(null)
  // Trình duyệt không có IntersectionObserver → tải ngay.
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined')
  const [attempt, setAttempt] = useState(0)
  // state.key = src#attempt mà state đang mô tả.
  const [state, setState] = useState({ key: null, url: null, error: null })
  const key = `${src}#${attempt}`

  useEffect(() => {
    if (visible) return undefined
    const el = boxRef.current
    if (!el) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [visible])

  useEffect(() => {
    if (!visible || !src) return undefined
    const controller = new AbortController()
    let objectUrl = null
    apiFetchBlob(src, { signal: controller.signal }).then(
      (blob) => {
        objectUrl = URL.createObjectURL(blob)
        setState({ key, url: objectUrl, error: null })
      },
      (error) => {
        if (error?.name === 'AbortError') return
        setState({ key, url: null, error })
      },
    )
    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [visible, src, key])

  const current = state.key === key ? state : { url: null, error: null }

  if (current.url) {
    return <img src={current.url} alt={alt} width={width} height={height} className={className} />
  }

  if (current.error) {
    return (
      <span ref={boxRef} className="auth-img auth-img--error" role="img" aria-label={alt}>
        <span>Không tải được ảnh. {current.error.message}</span>
        {retryable && (
          <button type="button" className="btn btn--outline" onClick={() => setAttempt((n) => n + 1)}>
            Thử lại
          </button>
        )}
      </span>
    )
  }

  return (
    <span ref={boxRef} className="auth-img auth-img--loading" role="img" aria-label={alt}>
      <span className="auth-img__text">Đang tải ảnh…</span>
    </span>
  )
}
