import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import { homeFor } from '../auth/roles.js'
import { usePageTitle } from '../usePageTitle.js'

// G1 (catalogue) làm ở prompt sau; tạm thời chỉ có tiêu đề và lối vào đăng nhập.
export default function Home() {
  usePageTitle(null)
  const { user } = useAuth()
  return (
    <section className="page">
      <h1>GradStudio</h1>
      <p>Màn dịch vụ và bảng giá làm ở bước G1.</p>
      <p>
        {user ? (
          <Link to={homeFor(user.role)} className="btn btn--primary">
            Tới trang của bạn
          </Link>
        ) : (
          <Link to="/login" className="btn btn--primary">
            Đăng nhập
          </Link>
        )}
      </p>
    </section>
  )
}
