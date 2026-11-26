import { Loader2Icon } from 'lucide-react'
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDay, isSameDay } from '@/lib/format'
import type { UiMessage } from '@/hooks/use-room-messages'
import { MessageBubble } from './MessageBubble'

/** ข้อความของคนเดียวกันที่ห่างกันไม่เกินนี้จะรวมเป็นกลุ่มเดียว */
const GROUP_GAP_MS = 5 * 60_000
/** ถือว่า "อยู่ล่างสุด" ถ้าห่างจากล่างไม่เกินนี้ (px) */
const BOTTOM_THRESHOLD = 120
/** เลื่อนขึ้นจนห่างจากบนไม่เกินนี้ (px) จะโหลดข้อความเก่าอัตโนมัติ */
const TOP_THRESHOLD = 80

interface MessageListProps {
  messages: UiMessage[]
  loading: boolean
  currentUserId: string
  isOnline: (userId: string) => boolean
  hasOlder: boolean
  loadingOlder: boolean
  onLoadOlder: () => void
  onRetry: (id: string) => void
  onDiscard: (id: string) => void
}

export function MessageList({
  messages,
  loading,
  currentUserId,
  isOnline,
  hasOlder,
  loadingOlder,
  onLoadOlder,
  onRetry,
  onDiscard,
}: MessageListProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const atBottom = useRef(true)
  /** ระยะจากล่างสุดก่อนโหลดข้อความเก่า ใช้คืนตำแหน่งเดิมหลัง prepend */
  const restoreFromBottom = useRef<number | null>(null)
  const lastMessageId = useRef<string | undefined>(undefined)

  const getViewport = () =>
    rootRef.current?.querySelector<HTMLDivElement>('[data-slot="scroll-area-viewport"]') ?? null

  const requestOlder = useCallback(() => {
    const vp = getViewport()
    if (!vp || !hasOlder || loadingOlder) return
    restoreFromBottom.current = vp.scrollHeight - vp.scrollTop
    onLoadOlder()
  }, [hasOlder, loadingOlder, onLoadOlder])

  useEffect(() => {
    const vp = getViewport()
    if (!vp) return
    const onScroll = () => {
      atBottom.current = vp.scrollHeight - vp.scrollTop - vp.clientHeight < BOTTOM_THRESHOLD
      if (vp.scrollTop < TOP_THRESHOLD) requestOlder()
    }
    vp.addEventListener('scroll', onScroll, { passive: true })
    return () => vp.removeEventListener('scroll', onScroll)
  }, [requestOlder])

  useLayoutEffect(() => {
    const vp = getViewport()
    if (!vp) return

    // โหลดข้อความเก่าเสร็จ → คงตำแหน่งเดิมไว้ ไม่ให้กระโดด
    if (restoreFromBottom.current !== null && !loadingOlder) {
      vp.scrollTop = vp.scrollHeight - restoreFromBottom.current
      restoreFromBottom.current = null
      return
    }

    const last = messages.at(-1)
    const isNewLast = last && last.id !== lastMessageId.current
    lastMessageId.current = last?.id

    // ข้อความใหม่: เลื่อนลงถ้าอยู่ล่างอยู่แล้ว หรือเป็นข้อความที่เราส่งเอง
    if (isNewLast && (atBottom.current || last.sender.id === currentUserId)) {
      vp.scrollTop = vp.scrollHeight
      atBottom.current = true
    }
  }, [messages, loadingOlder, currentUserId])

  return (
    <ScrollArea ref={rootRef} className="min-h-0 flex-1">
      <div className="flex min-h-full flex-col py-4">
        {loading ? (
          <MessageSkeleton />
        ) : (
          <>
            {hasOlder && (
              <div className="flex justify-center pb-2">
                <Button variant="ghost" size="sm" onClick={requestOlder} disabled={loadingOlder}>
                  {loadingOlder && <Loader2Icon className="animate-spin" />}
                  โหลดข้อความก่อนหน้า
                </Button>
              </div>
            )}
            {!hasOlder && messages.length > 0 && (
              <p className="pb-2 text-center text-xs text-muted-foreground">— จุดเริ่มต้นของห้อง —</p>
            )}
            {messages.length === 0 && (
              <p className="m-auto text-sm text-muted-foreground">ยังไม่มีข้อความ เริ่มทักทายได้เลย 👋</p>
            )}

            {messages.map((m, i) => {
              const prev = messages[i - 1]
              const newDay = !prev || !isSameDay(prev.createdAt, m.createdAt)
              const showHeader =
                newDay ||
                prev.sender.id !== m.sender.id ||
                new Date(m.createdAt).getTime() - new Date(prev.createdAt).getTime() > GROUP_GAP_MS

              return (
                <Fragment key={m.id}>
                  {newDay && (
                    <div className="my-3 flex items-center gap-3 px-4 text-xs text-muted-foreground">
                      <div className="h-px flex-1 bg-border" />
                      {formatDay(m.createdAt)}
                      <div className="h-px flex-1 bg-border" />
                    </div>
                  )}
                  <MessageBubble
                    message={m}
                    isOwn={m.sender.id === currentUserId}
                    showHeader={showHeader}
                    senderOnline={isOnline(m.sender.id)}
                    onRetry={onRetry}
                    onDiscard={onDiscard}
                  />
                </Fragment>
              )
            })}
          </>
        )}
      </div>
    </ScrollArea>
  )
}

function MessageSkeleton() {
  return (
    <div className="flex flex-col gap-4 px-4">
      {[60, 40, 75, 50, 30].map((w, i) => (
        <div key={i} className={i % 3 === 2 ? 'flex justify-end' : 'flex gap-2'}>
          {i % 3 !== 2 && <Skeleton className="size-8 rounded-full" />}
          <Skeleton className="h-9 rounded-2xl" style={{ width: `${w}%` }} />
        </div>
      ))}
    </div>
  )
}
