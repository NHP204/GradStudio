import { useContext } from 'react'
import { AuthContext } from './context.js'

/** { user, token, restoring, restoreError, retryRestore, login(email, password), logout() } */
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth() phải nằm trong <AuthProvider>')
  return ctx
}
