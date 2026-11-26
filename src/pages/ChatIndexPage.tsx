import { MessagesSquareIcon } from 'lucide-react'
import { ChatHeader } from '@/components/chat/ChatHeader'
import { useCurrentUser } from '@/providers/auth-context'
import { useChatContext } from './chat-context'

export function ChatIndexPage() {
  const user = useCurrentUser()
  const { rooms, roomsLoading } = useChatContext()

  return (
    <>
      <ChatHeader>
        <h1 className="font-medium">หน้าหลัก</h1>
      </ChatHeader>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <MessagesSquareIcon className="size-10 text-muted-foreground" />
        <h2 className="text-lg font-semibold">สวัสดี {user.displayName}</h2>
        <p className="max-w-xs text-sm text-muted-foreground">
          {roomsLoading
            ? 'กำลังโหลดรายการห้อง…'
            : rooms.length > 0
              ? 'เลือกห้องจากแถบด้านซ้ายเพื่อเริ่มแชท'
              : 'ยังไม่มีห้องเลย กดปุ่ม + ที่แถบด้านซ้ายเพื่อสร้างห้องแรก'}
        </p>
      </div>
    </>
  )
}
