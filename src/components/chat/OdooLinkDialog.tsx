import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2Icon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { FormInput } from '@/components/auth/FormInput'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { FieldGroup } from '@/components/ui/field'
import { errorMessage, odooApi } from '@/lib/api'
import { odooLinkSchema, type OdooLinkValues } from '@/lib/schemas'
import type { OdooStatus } from '@/shared/events'

interface OdooLinkDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function OdooLinkDialog({ open, onOpenChange }: OdooLinkDialogProps) {
  const [status, setStatus] = useState<OdooStatus | null>(null)
  const [unlinking, setUnlinking] = useState(false)
  const form = useForm<OdooLinkValues>({
    resolver: zodResolver(odooLinkSchema),
    defaultValues: { login: '', apiKey: '' },
  })

  useEffect(() => {
    if (!open) return
    let cancelled = false
    odooApi
      .status()
      .then((s) => !cancelled && setStatus(s))
      .catch((err: unknown) => !cancelled && toast.error(errorMessage(err)))
    return () => {
      cancelled = true
    }
  }, [open])

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      setStatus(await odooApi.link(values))
      form.reset()
      toast.success('ผูกบัญชี Odoo แล้ว')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  })

  const unlink = async () => {
    setUnlinking(true)
    try {
      setStatus(await odooApi.unlink())
      toast.success('ยกเลิกการผูกบัญชี Odoo แล้ว')
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setUnlinking(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) form.reset()
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>บัญชี Odoo</DialogTitle>
          <DialogDescription>
            ผูกบัญชีแล้ว ข้อความที่คุณส่งจะขึ้นใน Odoo Discuss ในชื่อของคุณ ถ้าไม่ผูกจะขึ้นเป็น “[ชื่อของคุณ] ข้อความ”
            ผ่านบัญชีกลางของระบบ
          </DialogDescription>
        </DialogHeader>

        {!status ? (
          <Loader2Icon className="mx-auto size-5 animate-spin text-muted-foreground" />
        ) : !status.enabled ? (
          <p className="text-sm text-muted-foreground">เซิร์ฟเวอร์ยังไม่ได้ตั้งค่าการเชื่อมต่อ Odoo</p>
        ) : status.linked ? (
          <>
            <p className="text-sm">
              ผูกกับ <span className="font-medium">{status.linked.name}</span>{' '}
              <span className="text-muted-foreground">({status.linked.login})</span>
            </p>
            <DialogFooter>
              <Button variant="destructive" onClick={() => void unlink()} disabled={unlinking}>
                {unlinking && <Loader2Icon className="animate-spin" />}
                ยกเลิกการผูก
              </Button>
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={onSubmit} noValidate>
            <FieldGroup>
              <FormInput control={form.control} name="login" label="Login (อีเมล) ของ Odoo" autoComplete="username" />
              <FormInput
                control={form.control}
                name="apiKey"
                label="API key"
                type="password"
                autoComplete="off"
                description="สร้างได้ใน Odoo: รูปโปรไฟล์ → My Profile (การตั้งค่า) → Account Security → New API Key"
              />
              <DialogFooter>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting && <Loader2Icon className="animate-spin" />}
                  ผูกบัญชี
                </Button>
              </DialogFooter>
            </FieldGroup>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
