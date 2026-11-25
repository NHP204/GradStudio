import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { apiFetch, setApiToken, setUnauthenticatedHandler } from '../api.js'
import { AuthContext } from './context.js'

// User + token sống trong một context duy nhất (context.js), đọc qua useAuth() (useAuth.js).
// Token lưu localStorage; tải lại trang → GET /api/auth/me để khôi phục user (01-auth.md).

const STORAGE_KEY = 'gradstudio.token'

function readStoredToken() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function writeStoredToken(token) {
  try {
    if (token) localStorage.setItem(STORAGE_KEY, token)
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // trình duyệt chặn localStorage: phiên chỉ sống tới khi tải lại trang
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const t = readStoredToken()
    setApiToken(t)
    return t
  })
  const [user, setUser] = useState(null)
  // Khôi phục phiên: 'idle' | 'loading' | 'error'
  const [restore, setRestore] = useState({ status: token ? 'loading' : 'idle', error: null })
  const [restoreAttempt, setRestoreAttempt] = useState(0)
  const startedRef = useRef(null)

  const clearSession = useCallback(() => {
    startedRef.current = null
    writeStoredToken(null)
    setApiToken(null)
    setToken(null)
    setUser(null)
    setRestore({ status: 'idle', error: null })
  }, [])

  useEffect(() => {
    setUnauthenticatedHandler(clearSession)
    return () => setUnauthenticatedHandler(null)
  }, [clearSession])

  // Đúng một GET /api/auth/me cho mỗi lần khôi phục (kể cả khi StrictMode chạy effect hai lần).
  useEffect(() => {
    if (!token || user) return
    const key = `${token}#${restoreAttempt}`
    if (startedRef.current === key) return
    startedRef.current = key
    setRestore({ status: 'loading', error: null })
    apiFetch('/api/auth/me').then(
      (data) => {
        if (startedRef.current !== key) return // đã đăng xuất / đăng nhập lại trong lúc chờ
        setUser(data.user)
        setRestore({ status: 'idle', error: null })
      },
      (error) => {
        if (startedRef.current !== key) return
        if (error.status === 401) clearSession()
        else setRestore({ status: 'error', error })
      },
    )
  }, [token, user, restoreAttempt, clearSession])

  const retryRestore = useCallback(() => setRestoreAttempt((n) => n + 1), [])

  const login = useCallback(async (email, password) => {
    const data = await apiFetch('/api/auth/login', { method: 'POST', body: { email, password } })
    startedRef.current = null
    writeStoredToken(data.token)
    setApiToken(data.token)
    // Đặt user trước token để effect khôi phục không gọi /me thêm lần nữa.
    setUser(data.user)
    setToken(data.token)
    setRestore({ status: 'idle', error: null })
    return data.user
  }, [])

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const value = useMemo(
    () => ({
      user,
      token,
      // đang có token nhưng chưa biết user (đang gọi /me, hoặc /me lỗi)
      restoring: Boolean(token) && !user,
      restoreError: restore.status === 'error' ? restore.error : null,
      retryRestore,
      login,
      logout,
    }),
    [user, token, restore, retryRestore, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
