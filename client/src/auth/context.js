import { createContext } from 'react'

// Một context duy nhất cho user + token; AuthProvider cấp giá trị, useAuth() đọc.
export const AuthContext = createContext(null)
