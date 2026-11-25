import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import RequireRole from './components/RequireRole.jsx'
import AdminBookingPending from './pages/AdminBookingPending.jsx'
import AdminConversation from './pages/AdminConversation.jsx'
import AdminConversations from './pages/AdminConversations.jsx'
import BookingRequest from './pages/BookingRequest.jsx'
import CustomerChat from './pages/CustomerChat.jsx'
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
              <CustomerChat />
            </RequireRole>
          }
        />
        <Route
          path="booking-request"
          element={
            <RequireRole roles={['customer']}>
              <BookingRequest />
            </RequireRole>
          }
        />
        <Route
          path="admin/conversations"
          element={
            <RequireRole roles={['admin']}>
              <AdminConversations />
            </RequireRole>
          }
        />
        <Route
          path="admin/conversations/:id"
          element={
            <RequireRole roles={['admin']}>
              <AdminConversation />
            </RequireRole>
          }
        />
        <Route
          path="admin/bookings/:code"
          element={
            <RequireRole roles={['admin']}>
              <AdminBookingPending />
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
