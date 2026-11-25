// Trang chủ và mục nav của từng vai trò (role đọc từ user mà /api/auth/... trả về, không từ URL).

export const ROLE_HOME = {
  customer: '/bookings',
  admin: '/admin/conversations',
  staff: '/staff/jobs',
  superadmin: '/superadmin/admins',
}

export const ROLE_LABEL = {
  customer: 'Khách hàng',
  admin: 'Admin',
  staff: 'Nhân viên',
  superadmin: 'Superadmin',
}

// Chỉ các route đã có; thêm mục khi làm bước tương ứng.
export const ROLE_NAV = {
  customer: [
    { to: '/', label: 'Dịch vụ', end: true },
    { to: '/chat', label: 'Chat với studio' },
    { to: '/bookings', label: 'Lịch chụp của tôi' },
    { to: '/reminders', label: 'Nhắc lịch' },
  ],
  admin: [
    { to: '/admin/conversations', label: 'Hội thoại' },
    { to: '/admin/bookings', label: 'Booking' },
  ],
  staff: [{ to: '/staff/jobs', label: 'Việc của tôi' }],
  superadmin: [
    { to: '/superadmin/admins', label: 'Tài khoản Admin' },
    { to: '/superadmin/settings', label: 'Cài đặt' },
  ],
}

export const GUEST_NAV = [{ to: '/', label: 'Dịch vụ', end: true }]

export function homeFor(role) {
  return ROLE_HOME[role] || '/'
}
