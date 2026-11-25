import { useCallback, useEffect, useRef, useState } from 'react'
import { apiFetch } from './api.js'

/**
 * Tải dữ liệu cho một màn: const { data, loading, error, retry } = useApiData('/api/bookings')
 * - Đúng MỘT request cho mỗi lần tải (StrictMode chạy effect hai lần cũng không gửi thêm).
 * - retry() tải lại bằng request mới, không reload trang.
 * - path = null → chưa tải (ví dụ còn chờ tham số).
 */
export function useApiData(path) {
  const [state, setState] = useState({ data: null, loading: path != null, error: null })
  const [attempt, setAttempt] = useState(0)
  const startedRef = useRef(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (path == null) return
    const key = `${path}#${attempt}`
    if (startedRef.current === key) return
    startedRef.current = key
    setState({ data: null, loading: true, error: null })
    apiFetch(path).then(
      (data) => {
        if (mountedRef.current && startedRef.current === key) setState({ data, loading: false, error: null })
      },
      (error) => {
        if (mountedRef.current && startedRef.current === key) setState({ data: null, loading: false, error })
      },
    )
  }, [path, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  return { ...state, retry }
}
