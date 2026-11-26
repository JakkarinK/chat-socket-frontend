import { HashIcon } from 'lucide-react'
import { useCallback } from 'react'
import { Link, useParams } from 'react-router'
import { ChatHeader } from '@/components/chat/ChatHeader'
import { MessageInput } from '@/components/chat/MessageInput'
import { MessageList } from '@/components/chat/MessageList'
import { TypingIndicator } from '@/components/chat/TypingIndicator'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useRoomMessages } from '@/hooks/use-room-messages'
import { useTypingUsers } from '@/hooks/use-typing'
import { useCurrentUser } from '@/providers/auth-context'
import { useSocket } from '@/providers/socket-context'
import type { RoomDTO } from '@/shared/events'
import { useChatContext } from './chat-context'

export function ChatRoomPage() {
  const { roomId } = useParams()
  const { rooms, roomsLoading } = useChatContext()
  const room = rooms.find((r) => r.id === roomId)

  if (room) return <ChatRoom key={room.id} room={room} />

  if (roomsLoading) {
    return (
      <ChatHeader>
        <Skeleton className="h-5 w-40" />
      </ChatHeader>
    )
  }

  return (
    <>
      <ChatHeader />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <p className="text-muted-foreground">ไม่พบห้องนี้</p>
        <Button asChild variant="outline">
          <Link to="/chat">กลับหน้าหลัก</Link>
        </Button>
      </div>
    </>
  )
}

function ChatRoom({ room }: { room: RoomDTO }) {
  const me = useCurrentUser()
  const { connected, onlineUsers } = useSocket()
  const chat = useRoomMessages(room.id)
  const typingUsers = useTypingUsers(room.id)
  const isOnline = useCallback((userId: string) => onlineUsers.has(userId), [onlineUsers])

  return (
    <>
      <ChatHeader>
        <HashIcon className="size-4 shrink-0 text-muted-foreground" />
        <h1 className="truncate font-medium">{room.name}</h1>
      </ChatHeader>

      <MessageList
        messages={chat.messages}
        loading={chat.status === 'loading'}
        currentUserId={me.id}
        isOnline={isOnline}
        hasOlder={chat.hasOlder}
        loadingOlder={chat.loadingOlder}
        onLoadOlder={() => void chat.loadOlder()}
        onRetry={chat.retry}
        onDiscard={chat.discard}
      />

      <TypingIndicator users={typingUsers} />
      <MessageInput roomId={room.id} roomName={room.name} disabled={!connected} onSend={chat.send} />
    </>
  )
}
