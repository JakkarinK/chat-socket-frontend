import { SendHorizontalIcon } from 'lucide-react'
import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useTypingEmitter } from '@/hooks/use-typing'
import { LIMITS } from '@/shared/events'

interface MessageInputProps {
  roomId: string
  roomName: string
  disabled: boolean
  onSend: (text: string) => void
}

export function MessageInput({ roomId, roomName, disabled, onSend }: MessageInputProps) {
  const [text, setText] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const typing = useTypingEmitter(roomId)
  const canSend = !disabled && text.trim().length > 0

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    if (!canSend) return
    onSend(text.trim())
    setText('')
    typing.stop()
    textareaRef.current?.focus()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter = ส่ง, Shift+Enter = ขึ้นบรรทัดใหม่ (ข้ามตอนกำลังเลือกคำจาก IME)
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <form onSubmit={submit} className="flex items-end gap-2 border-t p-3">
      <Textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          if (e.target.value) typing.notify()
          else typing.stop()
        }}
        onKeyDown={onKeyDown}
        onBlur={typing.stop}
        placeholder={disabled ? 'กำลังเชื่อมต่อ…' : `ส่งข้อความใน # ${roomName}`}
        maxLength={LIMITS.messageMax}
        rows={1}
        autoFocus
        className="max-h-40 min-h-10 resize-none"
        aria-label="ข้อความ"
      />
      <Button type="submit" size="icon" disabled={!canSend} aria-label="ส่ง">
        <SendHorizontalIcon />
      </Button>
    </form>
  )
}
