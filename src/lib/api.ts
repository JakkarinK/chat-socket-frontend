import type { AuthResponse, MessagePage, OdooStatus, RoomDTO, UserDTO } from '@/shared/events'

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

const TOKEN_KEY = 'chat-socket:token'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

let unauthorizedHandler: (() => void) | null = null

/** AuthProvider ลงทะเบียนไว้ เพื่อ logout อัตโนมัติเมื่อ token หมดอายุ */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
}

async function request<T>(path: string, { method = 'GET', body, signal }: RequestOptions = {}): Promise<T> {
  const token = tokenStorage.get()

  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err
    throw new ApiError(0, 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้')
  }

  const data = (await res.json().catch(() => ({}))) as { error?: string }
  if (!res.ok) {
    if (res.status === 401 && token) unauthorizedHandler?.()
    throw new ApiError(res.status, data.error ?? `เกิดข้อผิดพลาด (HTTP ${res.status})`)
  }
  return data as T
}

export const authApi = {
  register: (body: { username: string; password: string; displayName?: string }) =>
    request<AuthResponse>('/api/auth/register', { method: 'POST', body }),
  login: (body: { username: string; password: string }) =>
    request<AuthResponse>('/api/auth/login', { method: 'POST', body }),
  me: () => request<{ user: UserDTO }>('/api/auth/me'),
}

export const roomApi = {
  list: (signal?: AbortSignal) => request<{ rooms: RoomDTO[] }>('/api/rooms', { signal }),
  create: (name: string) => request<{ room: RoomDTO }>('/api/rooms', { method: 'POST', body: { name } }),
  messages: (roomId: string, before?: string, signal?: AbortSignal) => {
    const qs = before ? `?before=${encodeURIComponent(before)}` : ''
    return request<MessagePage>(`/api/rooms/${roomId}/messages${qs}`, { signal })
  },
}

export const odooApi = {
  status: () => request<OdooStatus>('/api/odoo/link'),
  link: (body: { login: string; apiKey: string }) => request<OdooStatus>('/api/odoo/link', { method: 'POST', body }),
  unlink: () => request<OdooStatus>('/api/odoo/link', { method: 'DELETE' }),
}

export function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ'
}
