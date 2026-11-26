import { z } from 'zod'
import { LIMITS } from '@/shared/events'

// กฎเดียวกับ backend/src/lib/validation.ts — ตรวจฝั่ง client เพื่อ UX ส่วน server ตรวจซ้ำเสมอ

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'กรุณากรอก username'),
  password: z.string().min(1, 'กรุณากรอกรหัสผ่าน'),
})
export type LoginValues = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(LIMITS.usernameMin, `ต้องยาวอย่างน้อย ${LIMITS.usernameMin} ตัวอักษร`)
      .max(LIMITS.usernameMax, `ยาวได้ไม่เกิน ${LIMITS.usernameMax} ตัวอักษร`)
      .regex(/^[a-zA-Z0-9_]+$/, 'ใช้ได้เฉพาะ a-z, 0-9 และ _'),
    displayName: z.string().trim().max(LIMITS.displayNameMax, `ยาวได้ไม่เกิน ${LIMITS.displayNameMax} ตัวอักษร`),
    password: z
      .string()
      .min(LIMITS.passwordMin, `ต้องยาวอย่างน้อย ${LIMITS.passwordMin} ตัวอักษร`)
      .max(72, 'ยาวได้ไม่เกิน 72 ตัวอักษร'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'รหัสผ่านไม่ตรงกัน',
  })
export type RegisterValues = z.infer<typeof registerSchema>

export const odooLinkSchema = z.object({
  login: z.string().trim().min(1, 'กรุณากรอก login ของ Odoo'),
  apiKey: z.string().trim().min(1, 'กรุณากรอก API key'),
})
export type OdooLinkValues = z.infer<typeof odooLinkSchema>

export const createRoomSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'กรุณากรอกชื่อห้อง')
    .max(LIMITS.roomNameMax, `ยาวได้ไม่เกิน ${LIMITS.roomNameMax} ตัวอักษร`),
})
export type CreateRoomValues = z.infer<typeof createRoomSchema>
