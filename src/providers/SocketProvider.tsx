import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { createSocket } from '@/lib/socket'
import type { UserDTO } from '@/shared/events'
import { useAuth } from './auth-context'
import { SocketContext, type SocketContextValue } from './socket-context'

/** สร้าง socket เมื่อ login แล้ว และ disconnect เมื่อ logout (component นี้ถูก unmount) */
export function SocketProvider({ token, children }: { token: string; children: ReactNode }) {
  const { logout } = useAuth()
  const socket = useMemo(() => createSocket(token), [token])
  const [connected, setConnected] = useState(false)
  const [onlineUsers, setOnlineUsers] = useState<ReadonlyMap<string, UserDTO>>(new Map())

  useEffect(() => {
    const onConnect = () => setConnected(true)
    const onDisconnect = () => setConnected(false)
    const onConnectError = (err: Error) => {
      setConnected(false)
      if (err.message === 'unauthorized') {
        logout()
        toast.error('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่')
      }
      // error อื่น (เช่น server ล่ม) socket.io จะพยายามเชื่อมต่อใหม่เอง
    }

    const onPresenceInit = ({ users }: { users: UserDTO[] }) => {
      setOnlineUsers(new Map(users.map((u) => [u.id, u])))
    }
    const onPresence = ({ user, online }: { user: UserDTO; online: boolean }) => {
      setOnlineUsers((prev) => {
        const next = new Map(prev)
        if (online) next.set(user.id, user)
        else next.delete(user.id)
        return next
      })
    }

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('connect_error', onConnectError)
    socket.on('presence:init', onPresenceInit)
    socket.on('presence', onPresence)
    socket.connect()

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('connect_error', onConnectError)
      socket.off('presence:init', onPresenceInit)
      socket.off('presence', onPresence)
      socket.disconnect()
    }
  }, [socket, logout])

  const value = useMemo<SocketContextValue>(
    () => ({ socket, connected, onlineUsers }),
    [socket, connected, onlineUsers],
  )

  return <SocketContext value={value}>{children}</SocketContext>
}
