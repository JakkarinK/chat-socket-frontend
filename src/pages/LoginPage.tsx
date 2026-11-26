import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2Icon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { AuthCard } from '@/components/auth/AuthCard'
import { FormInput } from '@/components/auth/FormInput'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { errorMessage } from '@/lib/api'
import { loginSchema, type LoginValues } from '@/lib/schemas'
import { useAuth } from '@/providers/auth-context'

export function LoginPage() {
  const { login } = useAuth()
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await login(values) // สำเร็จแล้ว GuestOnly จะพาไปหน้าแชทเอง
    } catch (err) {
      toast.error(errorMessage(err))
    }
  })

  return (
    <AuthCard
      title="เข้าสู่ระบบ"
      description="กรอก username และรหัสผ่านเพื่อเริ่มแชท"
      footer={
        <span>
          ยังไม่มีบัญชี?{' '}
          <Link to="/register" className="font-medium text-foreground underline underline-offset-4">
            สมัครสมาชิก
          </Link>
        </span>
      }
    >
      <form onSubmit={onSubmit} noValidate>
        <FieldGroup>
          <FormInput control={form.control} name="username" label="Username" autoComplete="username" autoFocus />
          <FormInput
            control={form.control}
            name="password"
            label="รหัสผ่าน"
            type="password"
            autoComplete="current-password"
          />
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2Icon className="animate-spin" />}
            เข้าสู่ระบบ
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  )
}
