import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import { homeFor } from '../auth/roles.js'
import { usePageTitle } from '../usePageTitle.js'

export default function Forbidden() {
  usePageTitle('Không có quyền')
  const { user } = useAuth()
  return (
    <section className="page">
      <h1>Bạn không có quyền xem trang này</h1>
      <p>
        Trang này dành cho vai trò khác. Muốn dùng vai trò khác, hãy đăng xuất rồi đăng nhập bằng
        tài khoản đó.
      </p>
      <p>
        <Link to={homeFor(user?.role)} className="btn btn--primary">
          Về trang chủ của bạn
        </Link>
      </p>
    </section>
  )
}
