import { startTransition } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import { GUEST_NAV, ROLE_LABEL, ROLE_NAV } from '../auth/roles.js'

export default function Layout() {
  const { user, token, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const nav = user ? ROLE_NAV[user.role] || GUEST_NAV : GUEST_NAV

  function handleLogout() {
    // React Router cập nhật vị trí trong một transition; đặt logout vào cùng transition để
    // màn bảo vệ không kịp render với user = null (nếu không sẽ chuyển sang /login?next=...).
    startTransition(() => {
      logout()
      navigate('/', { replace: true })
    })
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Bỏ qua, tới nội dung chính
      </a>
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="logo">
            Grad<span className="logo__accent">Studio</span>
          </Link>

          <div className="user">
            {user ? (
              <>
                <p className="user__info">
                  <span className="user__avatar" aria-hidden="true">
                    {user.name.trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="user__name">{user.name}</span>
                  <span className="role-tag">{ROLE_LABEL[user.role] || user.role}</span>
                </p>
                <button type="button" className="btn btn--outline" onClick={handleLogout}>
                  Đăng xuất
                </button>
              </>
            ) : token ? (
              // đang khôi phục phiên (hoặc khôi phục lỗi): vẫn cho đăng xuất
              <button type="button" className="btn btn--outline" onClick={handleLogout}>
                Đăng xuất
              </button>
            ) : pathname === '/login' ? null : (
              <Link to="/login" className="btn btn--primary">
                Đăng nhập
              </Link>
            )}
          </div>

          {nav.length > 0 && (
            <nav className="main-nav" aria-label="Điều hướng chính">
              <ul className="main-nav__list">
                {nav.map((item) => (
                  <li key={item.to}>
                    <NavLink to={item.to} end={item.end} className="main-nav__link">
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </header>

      <main id="main" className="site-main" tabIndex={-1}>
        <div className="container">
          <Outlet />
        </div>
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <p className="site-footer__brand">GradStudio</p>
          <p>Studio ảnh tốt nghiệp, kỷ yếu và chân dung.</p>
        </div>
      </footer>
    </>
  )
}
