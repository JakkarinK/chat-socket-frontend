import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2Icon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { FormInput } from '@/components/auth/FormInput'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { errorMessage, roomApi } from '@/lib/api'
import { createRoomSchema, type CreateRoomValues } from '@/lib/schemas'
import type { RoomDTO } from '@/shared/events'

interface CreateRoomDialogProps {
  trigger: ReactNode
  onCreated: (room: RoomDTO) => void
}

export function CreateRoomDialog({ trigger, onCreated }: CreateRoomDialogProps) {
  const [open, setOpen] = useState(false)
  const form = useForm<CreateRoomValues>({
    resolver: zodResolver(createRoomSchema),
    defaultValues: { name: '' },
  })

  const onSubmit = form.handleSubmit(async ({ name }) => {
    try {
      const { room } = await roomApi.create(name)
      onCreated(room)
      setOpen(false)
      form.reset()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  })

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) form.reset()
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>สร้างห้องใหม่</DialogTitle>
            <DialogDescription>ทุกคนจะเห็นห้องนี้และเข้าร่วมได้</DialogDescription>
          </DialogHeader>
          <FormInput control={form.control} name="name" label="ชื่อห้อง" autoComplete="off" autoFocus />
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                ยกเลิก
              </Button>
            </DialogClose>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Loader2Icon className="animate-spin" />}
              สร้างห้อง
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
