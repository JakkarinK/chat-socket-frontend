import { useCallback, useEffect, useRef, useState } from 'react'
import { useCurrentUser } from '@/providers/auth-context'
import { useSocket } from '@/providers/socket-context'
import type { TypingEvent, UserDTO } from '@/shared/events'

/** ถ้าไม่ได้รับ typing:stop (เช่นเน็ตหลุด) ให้ซ่อนเองหลังเวลานี้ */
const TYPING_EXPIRE_MS = 6_000
/** ส่ง typing:stop หลังหยุดพิมพ์นานเท่านี้ */
const TYPING_IDLE_MS = 2_000

/** รายชื่อคนอื่นที่กำลังพิมพ์ในห้อง */
export function useTypingUsers(roomId: string): UserDTO[] {
  const { socket } = useSocket()
  const me = useCurrentUser()
  const [typing, setTyping] = useState<UserDTO[]>([])
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const timerMap = timers.current
    const remove = (userId: string) => {
      clearTimeout(timerMap.get(userId))
      timerMap.delete(userId)
      setTyping((prev) => prev.filter((u) => u.id !== userId))
    }

    const onTyping = ({ roomId: rid, user, isTyping }: TypingEvent) => {
      if (rid !== roomId || user.id === me.id) return // ข้าม event จากแท็บอื่นของเราเอง
      if (!isTyping) return remove(user.id)

      clearTimeout(timerMap.get(user.id))
      timerMap.set(user.id, setTimeout(() => remove(user.id), TYPING_EXPIRE_MS))
      setTyping((prev) => (prev.some((u) => u.id === user.id) ? prev : [...prev, user]))
    }
    // คนส่งข้อความแล้ว = หยุดพิมพ์
    const onMessage = ({ roomId: rid, sender }: { roomId: string; sender: UserDTO }) => {
      if (rid === roomId) remove(sender.id)
    }

    socket.on('typing', onTyping)
    socket.on('message:new', onMessage)
    return () => {
      socket.off('typing', onTyping)
      socket.off('message:new', onMessage)
      for (const t of timerMap.values()) clearTimeout(t)
      timerMap.clear()
    }
  }, [socket, roomId, me.id])

  return typing
}

/** ส่ง typing:start / typing:stop ตามการพิมพ์ของเรา */
export function useTypingEmitter(roomId: string) {
  const { socket } = useSocket()
  const isTyping = useRef(false)
  const idleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const stop = useCallback(() => {
    clearTimeout(idleTimer.current)
    if (!isTyping.current) return
    isTyping.current = false
    socket.emit('typing:stop', { roomId })
  }, [socket, roomId])

  const notify = useCallback(() => {
    if (!isTyping.current) {
      isTyping.current = true
      socket.emit('typing:start', { roomId })
    }
    clearTimeout(idleTimer.current)
    idleTimer.current = setTimeout(stop, TYPING_IDLE_MS)
  }, [socket, roomId, stop])

  useEffect(() => stop, [stop])

  return { notify, stop }
}
