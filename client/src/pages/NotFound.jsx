import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import { homeFor } from '../auth/roles.js'
import { usePageTitle } from '../usePageTitle.js'

export default function NotFound() {
  usePageTitle('Không tìm thấy trang')
  const { user } = useAuth()
  return (
    <section className="page">
      <h1>Không tìm thấy trang</h1>
      <p>Đường dẫn này không có trong GradStudio. Có thể bạn gõ nhầm hoặc trang đã được chuyển.</p>
      <p>
        <Link to={user ? homeFor(user.role) : '/'} className="btn btn--primary">
          Về trang chủ
        </Link>
      </p>
    </section>
  )
}
