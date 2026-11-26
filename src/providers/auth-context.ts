import { createContext, useContext } from 'react'
import type { UserDTO } from '@/shared/events'
import type { LoginValues } from '@/lib/schemas'

export type AuthStatus = 'loading' | 'authenticated' | 'guest' | 'error'

export interface AuthContextValue {
  status: AuthStatus
  user: UserDTO | null
  token: string | null
  login: (values: LoginValues) => Promise<void>
  register: (values: { username: string; password: string; displayName?: string }) => Promise<void>
  logout: () => void
  /** ลองโหลดข้อมูลผู้ใช้ใหม่ (ใช้ตอน status = 'error' เช่น backend ล่ม) */
  retry: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth ต้องใช้ภายใน <AuthProvider>')
  return ctx
}

/** ใช้ในหน้าที่ผ่าน RequireAuth แล้วเท่านั้น */
export function useCurrentUser(): UserDTO {
  const { user } = useAuth()
  if (!user) throw new Error('useCurrentUser ต้องใช้หลังเข้าสู่ระบบแล้ว')
  return user
}
