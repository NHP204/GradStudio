import { createContext } from 'react'

// Một context duy nhất cho user + token; AuthProvider cấp giá trị, useAuth() đọc.
export const AuthContext = createContext(null)

// Câu báo trên trang đăng nhập khi máy chủ trả 401 cho một request có token (token hết hạn, server đổi JWT_SECRET…).
export const SESSION_EXPIRED_MESSAGE = 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
