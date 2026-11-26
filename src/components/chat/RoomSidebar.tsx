import { HashIcon, MessagesSquareIcon, PlusIcon } from 'lucide-react'
import { NavLink, useParams } from 'react-router'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { useCurrentUser } from '@/providers/auth-context'
import { useSocket } from '@/providers/socket-context'
import type { RoomDTO } from '@/shared/events'
import { CreateRoomDialog } from './CreateRoomDialog'
import { UserAvatar } from './UserAvatar'
import { UserMenu } from './UserMenu'

interface RoomSidebarProps {
  rooms: RoomDTO[]
  loading: boolean
  onRoomCreated: (room: RoomDTO) => void
}

export function RoomSidebar({ rooms, loading, onRoomCreated }: RoomSidebarProps) {
  const { roomId } = useParams()
  const { isMobile, setOpenMobile } = useSidebar()
  const me = useCurrentUser()
  const { onlineUsers } = useSocket()

  // แสดงตัวเองก่อน แล้วเรียงตามชื่อ
  const online = [...onlineUsers.values()].sort((a, b) =>
    a.id === me.id ? -1 : b.id === me.id ? 1 : a.displayName.localeCompare(b.displayName),
  )

  const closeOnMobile = () => {
    if (isMobile) setOpenMobile(false)
  }

  return (
    <Sidebar>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <NavLink to="/chat" onClick={closeOnMobile}>
                <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                  <MessagesSquareIcon className="size-4" />
                </div>
                <span className="font-semibold">Chat Socket</span>
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>ห้องแชท</SidebarGroupLabel>
          <CreateRoomDialog
            onCreated={(room) => {
              onRoomCreated(room)
              closeOnMobile()
            }}
            trigger={
              <SidebarGroupAction title="สร้างห้อง">
                <PlusIcon />
                <span className="sr-only">สร้างห้อง</span>
              </SidebarGroupAction>
            }
          />
          <SidebarGroupContent>
            <SidebarMenu>
              {loading &&
                Array.from({ length: 4 }, (_, i) => (
                  <SidebarMenuItem key={i}>
                    <SidebarMenuSkeleton />
                  </SidebarMenuItem>
                ))}
              {!loading && rooms.length === 0 && (
                <p className="px-2 py-1.5 text-xs text-muted-foreground">ยังไม่มีห้อง กด + เพื่อสร้าง</p>
              )}
              {rooms.map((room) => (
                <SidebarMenuItem key={room.id}>
                  <SidebarMenuButton asChild isActive={room.id === roomId}>
                    <NavLink to={`/chat/${room.id}`} onClick={closeOnMobile}>
                      <HashIcon />
                      <span className="truncate">{room.name}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Online — {online.length}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {online.map((user) => (
                <SidebarMenuItem key={user.id}>
                  <div className="flex items-center gap-2 px-2 py-1 text-sm">
                    <UserAvatar user={user} online size="sm" />
                    <span className="truncate">{user.displayName}</span>
                    {user.id === me.id && <span className="text-xs text-muted-foreground">(คุณ)</span>}
                  </div>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <UserMenu />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
