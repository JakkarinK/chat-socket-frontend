import { io, type Socket } from 'socket.io-client'
import type { ClientToServerEvents, ServerToClientEvents } from '@/shared/events'

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:4000'

/** ยังไม่ connect จนกว่าจะเรียก socket.connect() */
export function createSocket(token: string): AppSocket {
  return io(SOCKET_URL, {
    autoConnect: false,
    auth: { token },
  })
}

/** timeout ของ ack (ms) */
export const ACK_TIMEOUT = 10_000
