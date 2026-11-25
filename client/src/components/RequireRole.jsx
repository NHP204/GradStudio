import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import Forbidden from '../pages/Forbidden.jsx'
import { usePageTitle } from '../usePageTitle.js'
import DataState from './DataState.jsx'

/**
 * Bảo vệ route theo vai trò đọc từ user của token (đăng nhập hoặc GET /api/auth/me).
 * - Đang khôi phục phiên → trạng thái đang tải / lỗi + Thử lại.
 * - Chưa đăng nhập → /login?next=<đường dẫn hiện tại>.
 * - Sai vai trò → màn "không có quyền".
 */
export default function RequireRole({ roles, children }) {
  const { user, restoring } = useAuth()
  const location = useLocation()

  if (restoring) return <RestoringSession />

  if (!user) {
    const next = location.pathname + location.search + location.hash
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  }

  if (!roles.includes(user.role)) return <Forbidden />

  return children
}

function RestoringSession() {
  usePageTitle('Đang mở phiên')
  const { restoreError, retryRestore } = useAuth()
  return (
    <section className="page">
      <h1>Đang mở phiên đăng nhập</h1>
      <DataState
        loading={!restoreError}
        error={restoreError}
        retry={retryRestore}
        loadingMessage="Đang khôi phục phiên đăng nhập…"
      />
    </section>
  )
}
