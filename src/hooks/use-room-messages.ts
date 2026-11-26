import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { errorMessage, roomApi } from '@/lib/api'
import { ACK_TIMEOUT } from '@/lib/socket'
import { useCurrentUser } from '@/providers/auth-context'
import { useSocket } from '@/providers/socket-context'
import type { MessageDTO } from '@/shared/events'

export type PendingMessage = MessageDTO & { status: 'sending' | 'failed' }
export type UiMessage = MessageDTO | PendingMessage

export const isPending = (m: UiMessage): m is PendingMessage => 'status' in m

/** รวมข้อความ ตัดตัวซ้ำด้วย id แล้วเรียงตามเวลา */
function merge(current: MessageDTO[], incoming: MessageDTO[]): MessageDTO[] {
  const byId = new Map(current.map((m) => [m.id, m]))
  for (const m of incoming) byId.set(m.id, m)
  return [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
}

/**
 * จัดการข้อความของห้องเดียว: โหลดประวัติ, join/leave, รับ/ส่งข้อความ realtime
 * ควร mount ใหม่เมื่อเปลี่ยนห้อง (ใช้ key={roomId})
 */
export function useRoomMessages(roomId: string) {
  const me = useCurrentUser()
  const { socket, connected } = useSocket()

  const [messages, setMessages] = useState<MessageDTO[]>([])
  const [pending, setPending] = useState<PendingMessage[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  /** cursor สำหรับหน้าที่เก่ากว่า: undefined = ยังไม่โหลดหน้าแรก, null = ไม่มีแล้ว */
  const [olderCursor, setOlderCursor] = useState<string | null | undefined>(undefined)
  const [loadingOlder, setLoadingOlder] = useState(false)
  const loadingOlderRef = useRef(false)

  /** โหลดหน้าล่าสุดแล้ว merge (เรียกตอนเปิดห้อง และหลัง join/reconnect เพื่อเติมข้อความที่พลาดไป) */
  const refreshLatest = useCallback(
    (signal?: AbortSignal) =>
      roomApi.messages(roomId, undefined, signal).then(
        (page) => {
          setMessages((prev) => merge(prev, page.messages))
          setOlderCursor((prev) => (prev === undefined ? page.nextCursor : prev))
          setStatus('ready')
        },
        (err: unknown) => {
          if (signal?.aborted) return
          setStatus((prev) => (prev === 'loading' ? 'error' : prev))
          toast.error(`โหลดข้อความไม่สำเร็จ: ${errorMessage(err)}`)
        },
      ),
    [roomId],
  )

  useEffect(() => {
    const controller = new AbortController()
    void refreshLatest(controller.signal)
    return () => controller.abort()
  }, [refreshLatest])

  // join ห้องทุกครั้งที่เชื่อมต่อได้ (socket.io ลืม room หลัง reconnect)
  useEffect(() => {
    if (!connected) return
    let active = true
    socket.timeout(ACK_TIMEOUT).emit('room:join', { roomId }, (err, res) => {
      if (!active) return
      if (err || !res.ok) {
        toast.error(`เข้าห้องไม่สำเร็จ: ${err ? 'หมดเวลารอ server' : res.ok ? '' : res.error}`)
        return
      }
      void refreshLatest()
    })
    return () => {
      active = false
      if (socket.connected) socket.emit('room:leave', { roomId })
    }
  }, [socket, connected, roomId, refreshLatest])

  useEffect(() => {
    const onNew = (message: MessageDTO) => {
      if (message.roomId === roomId) setMessages((prev) => merge(prev, [message]))
    }
    socket.on('message:new', onNew)
    return () => {
      socket.off('message:new', onNew)
    }
  }, [socket, roomId])

  const loadOlder = useCallback(async () => {
    if (!olderCursor || loadingOlderRef.current) return
    loadingOlderRef.current = true
    setLoadingOlder(true)
    try {
      const page = await roomApi.messages(roomId, olderCursor)
      setMessages((prev) => merge(prev, page.messages))
      setOlderCursor(page.nextCursor)
    } catch (err) {
      toast.error(`โหลดข้อความเก่าไม่สำเร็จ: ${errorMessage(err)}`)
    } finally {
      loadingOlderRef.current = false
      setLoadingOlder(false)
    }
  }, [roomId, olderCursor])

  const emitSend = useCallback(
    (temp: PendingMessage) => {
      const fail = (reason: string) => {
        setPending((prev) => prev.map((m) => (m.id === temp.id ? { ...m, status: 'failed' } : m)))
        toast.error(`ส่งข้อความไม่สำเร็จ: ${reason}`)
      }
      if (!socket.connected) return fail('ไม่ได้เชื่อมต่อ server')

      socket.timeout(ACK_TIMEOUT).emit('message:send', { roomId, text: temp.text }, (err, res) => {
        if (err) return fail('หมดเวลารอ server')
        if (!res.ok) return fail(res.error)
        setPending((prev) => prev.filter((m) => m.id !== temp.id))
        setMessages((prev) => merge(prev, [res.message]))
      })
    },
    [socket, roomId],
  )

  const send = useCallback(
    (text: string) => {
      const temp: PendingMessage = {
        id: `temp-${crypto.randomUUID()}`,
        roomId,
        sender: me,
        text,
        createdAt: new Date().toISOString(),
        status: 'sending',
      }
      setPending((prev) => [...prev, temp])
      emitSend(temp)
    },
    [roomId, me, emitSend],
  )

  const retry = useCallback(
    (id: string) => {
      const target = pending.find((m) => m.id === id)
      if (!target) return
      const next: PendingMessage = { ...target, status: 'sending' }
      setPending((prev) => prev.map((m) => (m.id === id ? next : m)))
      emitSend(next)
    },
    [pending, emitSend],
  )

  const discard = useCallback((id: string) => {
    setPending((prev) => prev.filter((m) => m.id !== id))
  }, [])

  return {
    /** ข้อความที่ยืนยันแล้ว ตามด้วยข้อความที่กำลังส่ง/ส่งไม่สำเร็จ */
    messages: [...messages, ...pending] as UiMessage[],
    status,
    hasOlder: !!olderCursor,
    loadingOlder,
    loadOlder,
    send,
    retry,
    discard,
  }
}
