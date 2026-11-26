import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2Icon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { AuthCard } from '@/components/auth/AuthCard'
import { FormInput } from '@/components/auth/FormInput'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { ApiError, errorMessage } from '@/lib/api'
import { registerSchema, type RegisterValues } from '@/lib/schemas'
import { useAuth } from '@/providers/auth-context'

export function RegisterPage() {
  const { register } = useAuth()
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { username: '', displayName: '', password: '', confirmPassword: '' },
  })

  const onSubmit = form.handleSubmit(async ({ username, displayName, password }) => {
    try {
      await register({ username, password, displayName: displayName || undefined })
      toast.success('สมัครสมาชิกสำเร็จ')
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        form.setError('username', { message: err.message })
      } else {
        toast.error(errorMessage(err))
      }
    }
  })

  return (
    <AuthCard
      title="สมัครสมาชิก"
      description="สร้างบัญชีใหม่เพื่อเริ่มแชท"
      footer={
        <span>
          มีบัญชีแล้ว?{' '}
          <Link to="/login" className="font-medium text-foreground underline underline-offset-4">
            เข้าสู่ระบบ
          </Link>
        </span>
      }
    >
      <form onSubmit={onSubmit} noValidate>
        <FieldGroup>
          <FormInput
            control={form.control}
            name="username"
            label="Username"
            description="a-z, 0-9 และ _ (ไม่สนตัวพิมพ์เล็ก/ใหญ่)"
            autoComplete="username"
            autoFocus
          />
          <FormInput
            control={form.control}
            name="displayName"
            label="ชื่อที่แสดง"
            description="ไม่บังคับ — ถ้าไม่กรอกจะใช้ username"
            autoComplete="nickname"
          />
          <FormInput
            control={form.control}
            name="password"
            label="รหัสผ่าน"
            type="password"
            autoComplete="new-password"
          />
          <FormInput
            control={form.control}
            name="confirmPassword"
            label="ยืนยันรหัสผ่าน"
            type="password"
            autoComplete="new-password"
          />
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2Icon className="animate-spin" />}
            สมัครสมาชิก
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  )
}
