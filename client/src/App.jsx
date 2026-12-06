import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import RequireRole from './components/RequireRole.jsx'
import AdminBookingDetail from './pages/AdminBookingDetail.jsx'
import AdminBookings from './pages/AdminBookings.jsx'
import AdminConversation from './pages/AdminConversation.jsx'
import AdminConversations from './pages/AdminConversations.jsx'
import BookingDetail from './pages/BookingDetail.jsx'
import BookingRequest from './pages/BookingRequest.jsx'
import CustomerChat from './pages/CustomerChat.jsx'
import CustomerConversations from './pages/CustomerConversations.jsx'
import Gallery from './pages/Gallery.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import MyBookings from './pages/MyBookings.jsx'
import NotFound from './pages/NotFound.jsx'
import PaymentReturn from './pages/PaymentReturn.jsx'
import Reminders from './pages/Reminders.jsx'
import StaffJobs from './pages/StaffJobs.jsx'
import StaffPhotos from './pages/StaffPhotos.jsx'
import SuperAdmins from './pages/SuperAdmins.jsx'
import SuperSettings from './pages/SuperSettings.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        {/* VNP_RETURN_URL (07-payments.md): công khai, kết quả xác nhận bằng chữ ký VNPay, không cần token. */}
        <Route path="thanh-toan/ket-qua" element={<PaymentReturn />} />
        <Route
          path="bookings"
          element={
            <RequireRole roles={['customer']}>
              <MyBookings />
            </RequireRole>
          }
        />
        <Route
          path="bookings/:code"
          element={
            <RequireRole roles={['customer']}>
              <BookingDetail />
            </RequireRole>
          }
        />
        <Route
          path="bookings/:code/gallery"
          element={
            <RequireRole roles={['customer']}>
              <Gallery />
            </RequireRole>
          }
        />
        <Route
          path="reminders"
          element={
            <RequireRole roles={['customer']}>
              <Reminders />
            </RequireRole>
          }
        />
        <Route
          path="chat"
          element={
            <RequireRole roles={['customer']}>
              <CustomerConversations />
            </RequireRole>
          }
        />
        <Route
          path="chat/:id"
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
          path="admin/bookings"
          element={
            <RequireRole roles={['admin']}>
              <AdminBookings />
            </RequireRole>
          }
        />
        <Route
          path="admin/bookings/:code"
          element={
            <RequireRole roles={['admin']}>
              <AdminBookingDetail />
            </RequireRole>
          }
        />
        <Route
          path="staff/jobs"
          element={
            <RequireRole roles={['staff']}>
              <StaffJobs />
            </RequireRole>
          }
        />
        <Route
          path="staff/bookings/:code/photos"
          element={
            <RequireRole roles={['staff']}>
              <StaffPhotos />
            </RequireRole>
          }
        />
        <Route
          path="superadmin/admins"
          element={
            <RequireRole roles={['superadmin']}>
              <SuperAdmins />
            </RequireRole>
          }
        />
        <Route
          path="superadmin/settings"
          element={
            <RequireRole roles={['superadmin']}>
              <SuperSettings />
            </RequireRole>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
