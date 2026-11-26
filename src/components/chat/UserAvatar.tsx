import { Avatar, AvatarBadge, AvatarFallback } from '@/components/ui/avatar'
import { initials } from '@/lib/format'
import type { UserDTO } from '@/shared/events'

interface UserAvatarProps {
  user: Pick<UserDTO, 'displayName'>
  online?: boolean
  size?: 'default' | 'sm' | 'lg'
  className?: string
}

export function UserAvatar({ user, online, size, className }: UserAvatarProps) {
  return (
    <Avatar size={size} className={className}>
      <AvatarFallback>{initials(user.displayName)}</AvatarFallback>
      {online && <AvatarBadge className="bg-emerald-500" aria-label="online" />}
    </Avatar>
  )
}
