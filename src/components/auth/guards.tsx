import { Loader2Icon } from 'lucide-react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/providers/auth-context'
import { SocketProvider } from '@/providers/SocketProvider'

function FullScreen({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-4 text-center">{children}</div>
}

function AuthPending() {
  const { status, retry, logout } = useAuth()
  if (status === 'error') {
    return (
      <FullScreen>
        <p className="text-muted-foreground">เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจสอบว่า backend รันอยู่</p>
        <div className="flex gap-2">
          <Button onClick={retry}>ลองอีกครั้ง</Button>
          <Button variant="outline" onClick={logout}>
            ออกจากระบบ
          </Button>
        </div>
      </FullScreen>
    )
  }
  return (
    <FullScreen>
      <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
    </FullScreen>
  )
}

/** หน้าที่ต้อง login — สร้าง socket connection ให้ด้วย */
export function RequireAuth() {
  const { status, token } = useAuth()
  const location = useLocation()

  if (status === 'loading' || status === 'error') return <AuthPending />
  if (status === 'guest' || !token) return <Navigate to="/login" replace state={{ from: location.pathname }} />

  return (
    <SocketProvider token={token}>
      <Outlet />
    </SocketProvider>
  )
}

/** หน้า login/register — ถ้า login แล้วให้ไปหน้าแชท */
export function GuestOnly() {
  const { status } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/chat'

  if (status === 'loading') return <AuthPending />
  if (status === 'authenticated') return <Navigate to={from} replace />
  return <Outlet />
}
