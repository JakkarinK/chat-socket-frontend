import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { useSocket } from '@/providers/socket-context'

export function ChatHeader({ children }: { children?: ReactNode }) {
  const { connected } = useSocket()

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 data-vertical:h-4" />
      <div className="flex min-w-0 flex-1 items-center gap-2">{children}</div>
      {!connected && (
        <Badge variant="outline" className="shrink-0 text-amber-600 dark:text-amber-400">
          กำลังเชื่อมต่อ…
        </Badge>
      )}
    </header>
  )
}
