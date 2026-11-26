import { AlertCircleIcon, Loader2Icon, RotateCcwIcon, XIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { formatDateTime, formatTime } from '@/lib/format'
import { isPending, type UiMessage } from '@/hooks/use-room-messages'
import { UserAvatar } from './UserAvatar'

interface MessageBubbleProps {
  message: UiMessage
  isOwn: boolean
  /** ข้อความแรกของกลุ่ม (ผู้ส่งเปลี่ยน หรือเว้นช่วงนาน) → แสดงชื่อ + avatar */
  showHeader: boolean
  senderOnline: boolean
  onRetry: (id: string) => void
  onDiscard: (id: string) => void
}

function Time({ iso, className }: { iso: string; className?: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <time dateTime={iso} className={cn('text-xs text-muted-foreground', className)}>
          {formatTime(iso)}
        </time>
      </TooltipTrigger>
      <TooltipContent>{formatDateTime(iso)}</TooltipContent>
    </Tooltip>
  )
}

export function MessageBubble({ message, isOwn, showHeader, senderOnline, onRetry, onDiscard }: MessageBubbleProps) {
  const pending = isPending(message) ? message.status : null

  return (
    <div className={cn('group flex gap-2 px-4', isOwn && 'flex-row-reverse', showHeader ? 'mt-3' : 'mt-0.5')}>
      {!isOwn && (
        <div className="w-8 shrink-0">
          {showHeader && <UserAvatar user={message.sender} online={senderOnline} />}
        </div>
      )}

      <div className={cn('flex max-w-[75%] min-w-0 flex-col gap-1', isOwn && 'items-end')}>
        {showHeader && !isOwn && (
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-medium">{message.sender.displayName}</span>
            <Time iso={message.createdAt} />
          </div>
        )}

        <div className={cn('flex items-end gap-2', isOwn && 'flex-row-reverse')}>
          <div
            className={cn(
              'rounded-2xl px-3 py-2 text-sm break-words whitespace-pre-wrap',
              isOwn ? 'bg-primary text-primary-foreground' : 'bg-muted',
              pending === 'sending' && 'opacity-60',
              pending === 'failed' && 'bg-destructive/10 text-foreground ring-1 ring-destructive',
            )}
          >
            {message.text}
          </div>

          {isOwn && !pending && (
            <Time iso={message.createdAt} className="opacity-0 transition-opacity group-hover:opacity-100" />
          )}
          {pending === 'sending' && <Loader2Icon className="size-3.5 animate-spin text-muted-foreground" />}
        </div>

        {pending === 'failed' && (
          <div className="flex items-center gap-1 text-xs text-destructive">
            <AlertCircleIcon className="size-3.5" />
            ส่งไม่สำเร็จ
            <Button variant="ghost" size="xs" onClick={() => onRetry(message.id)}>
              <RotateCcwIcon /> ลองใหม่
            </Button>
            <Button variant="ghost" size="xs" onClick={() => onDiscard(message.id)}>
              <XIcon /> ลบ
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
