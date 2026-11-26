import { createContext, useContext } from 'react'
import type { AppSocket } from '@/lib/socket'
import type { UserDTO } from '@/shared/events'

export interface SocketContextValue {
  socket: AppSocket
  connected: boolean
  /** userId → ผู้ใช้ที่ online อยู่ */
  onlineUsers: ReadonlyMap<string, UserDTO>
}

export const SocketContext = createContext<SocketContextValue | null>(null)

export function useSocket(): SocketContextValue {
  const ctx = useContext(SocketContext)
  if (!ctx) throw new Error('useSocket ต้องใช้ภายใน <SocketProvider>')
  return ctx
}
