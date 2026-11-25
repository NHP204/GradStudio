import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import RequireRole from './components/RequireRole.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import NotFound from './pages/NotFound.jsx'
import Placeholder from './pages/Placeholder.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route
          path="bookings"
          element={
            <RequireRole roles={['customer']}>
              <Placeholder title="Lịch chụp của tôi" step="G7" />
            </RequireRole>
          }
        />
        <Route
          path="chat"
          element={
            <RequireRole roles={['customer']}>
              <Placeholder title="Chat với studio" step="G3" />
            </RequireRole>
          }
        />
        <Route
          path="booking-request"
          element={
            <RequireRole roles={['customer']}>
              <Placeholder title="Gửi yêu cầu đặt chụp" step="G3" />
            </RequireRole>
          }
        />
        <Route
          path="admin/conversations"
          element={
            <RequireRole roles={['admin']}>
              <Placeholder title="Hội thoại" step="G4" />
            </RequireRole>
          }
        />
        <Route
          path="staff/jobs"
          element={
            <RequireRole roles={['staff']}>
              <Placeholder title="Việc được giao" step="G8" />
            </RequireRole>
          }
        />
        <Route
          path="superadmin/admins"
          element={
            <RequireRole roles={['superadmin']}>
              <Placeholder title="Tài khoản Admin" step="G11" />
            </RequireRole>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
