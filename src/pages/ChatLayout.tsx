import { useCallback, useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { RoomSidebar } from '@/components/chat/RoomSidebar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { errorMessage, roomApi } from '@/lib/api'
import { useSocket } from '@/providers/socket-context'
import type { RoomDTO } from '@/shared/events'
import type { ChatOutletContext } from './chat-context'

export function ChatLayout() {
  const { socket } = useSocket()
  const navigate = useNavigate()
  const [rooms, setRooms] = useState<RoomDTO[]>([])
  const [loading, setLoading] = useState(true)

  const addRoom = useCallback((room: RoomDTO) => {
    setRooms((prev) => (prev.some((r) => r.id === room.id) ? prev : [room, ...prev]))
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    roomApi
      .list(controller.signal)
      .then(({ rooms }) => setRooms(rooms))
      .catch((err: unknown) => {
        if (!controller.signal.aborted) toast.error(`โหลดรายการห้องไม่สำเร็จ: ${errorMessage(err)}`)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [])

  // ห้องที่คนอื่นสร้าง
  useEffect(() => {
    socket.on('room:new', addRoom)
    return () => {
      socket.off('room:new', addRoom)
    }
  }, [socket, addRoom])

  const outletContext: ChatOutletContext = { rooms, roomsLoading: loading }

  return (
    <SidebarProvider>
      <RoomSidebar
        rooms={rooms}
        loading={loading}
        onRoomCreated={(room) => {
          addRoom(room)
          void navigate(`/chat/${room.id}`)
        }}
      />
      <SidebarInset className="h-svh min-w-0 overflow-hidden">
        <Outlet context={outletContext} />
      </SidebarInset>
    </SidebarProvider>
  )
}
