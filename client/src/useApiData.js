import { useCallback, useEffect, useRef, useState } from 'react'
import { apiFetch } from './api.js'

/**
 * Tải dữ liệu cho một màn: const { data, loading, error, retry } = useApiData('/api/bookings')
 * - Đúng MỘT request cho mỗi lần tải (StrictMode chạy effect hai lần cũng không gửi thêm).
 * - retry() tải lại bằng request mới, không reload trang.
 * - path = null → chưa tải (ví dụ còn chờ tham số).
 * - setData(updater) cập nhật dữ liệu đã tải từ câu trả lời của một thao tác (gửi tin…), không tải lại.
 */
export function useApiData(path) {
  // state.key = path#attempt mà state đang mô tả; khác key hiện tại → coi là đang tải
  // (path vừa đổi từ null hoặc sang id khác, effect chưa chạy: không trả dữ liệu cũ/rỗng như đã xong).
  const [state, setState] = useState({ key: null, data: null, loading: false, error: null })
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
    setState({ key, data: null, loading: true, error: null })
    apiFetch(path).then(
      (data) => {
        if (mountedRef.current && startedRef.current === key) setState({ key, data, loading: false, error: null })
      },
      (error) => {
        if (mountedRef.current && startedRef.current === key) setState({ key, data: null, loading: false, error })
      },
    )
  }, [path, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const setData = useCallback(
    (updater) =>
      setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })),
    [],
  )

  const key = path == null ? null : `${path}#${attempt}`
  if (key !== null && state.key !== key) {
    return { data: null, loading: true, error: null, retry, setData }
  }
  return { data: state.data, loading: state.loading, error: state.error, retry, setData }
}
