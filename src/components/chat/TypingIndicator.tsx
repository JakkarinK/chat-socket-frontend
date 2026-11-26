import type { UserDTO } from '@/shared/events'

function describe(users: UserDTO[]): string {
  const names = users.map((u) => u.displayName)
  if (names.length === 1) return `${names[0]} กำลังพิมพ์`
  if (names.length === 2) return `${names[0]} และ ${names[1]} กำลังพิมพ์`
  return `${names[0]} และอีก ${names.length - 1} คนกำลังพิมพ์`
}

export function TypingIndicator({ users }: { users: UserDTO[] }) {
  return (
    // จองความสูงไว้เสมอ เพื่อไม่ให้ layout กระตุกเวลาแสดง/ซ่อน
    <div className="h-5 px-4 text-xs text-muted-foreground" aria-live="polite">
      {users.length > 0 && (
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex gap-0.5">
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                className="size-1 animate-bounce rounded-full bg-muted-foreground"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </span>
          {describe(users)}…
        </span>
      )}
    </div>
  )
}
