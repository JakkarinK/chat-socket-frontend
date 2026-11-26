import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { ApiError, authApi, setUnauthorizedHandler, tokenStorage } from '@/lib/api'
import type { AuthResponse, UserDTO } from '@/shared/events'
import { AuthContext, type AuthContextValue, type AuthStatus } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(() => tokenStorage.get())
  const [user, setUser] = useState<UserDTO | null>(null)
  const [status, setStatus] = useState<AuthStatus>(() => (tokenStorage.get() ? 'loading' : 'guest'))
  const [attempt, setAttempt] = useState(0)

  const logout = useCallback(() => {
    tokenStorage.clear()
    setToken(null)
    setUser(null)
    setStatus('guest')
  }, [])

  // token หมดอายุระหว่างใช้งาน → logout
  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout()
      toast.error('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่')
    })
    return () => setUnauthorizedHandler(null)
  }, [logout])

  // มี token ค้างอยู่ตอนเปิดหน้า → ตรวจกับ /me
  useEffect(() => {
    if (!token || user) return
    let cancelled = false
    authApi
      .me()
      .then((res) => {
        if (cancelled) return
        setUser(res.user)
        setStatus('authenticated')
      })
      .catch((err: unknown) => {
        if (cancelled) return
        if (err instanceof ApiError && err.status === 401) logout()
        else setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [token, user, attempt, logout])

  const applyAuth = useCallback((res: AuthResponse) => {
    tokenStorage.set(res.token)
    setToken(res.token)
    setUser(res.user)
    setStatus('authenticated')
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      token,
      login: async (values) => applyAuth(await authApi.login(values)),
      register: async (values) => applyAuth(await authApi.register(values)),
      logout,
      retry: () => {
        setStatus('loading')
        setAttempt((n) => n + 1)
      },
    }),
    [status, user, token, applyAuth, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
