import type { Lang } from '../types/home'
import type {
  ApiErrorBody,
  AuthResponse,
  ForgotPasswordResponse,
  ResetPasswordResponse,
  UserProfileResponse,
} from '../types/auth'

function apiBase(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL as string | undefined
  return fromEnv?.replace(/\/$/, '') ?? ''
}

function authUrl(path: string, lang: Lang): string {
  return `${apiBase()}/api/auth${path}?lang=${lang}`
}

/**
 * رابط تسجيل الدخول الكامل (المتجر + لوحة التحكم):
 * `POST {{baseUrl}}/api/auth/login?lang={{lang}}`
 * الجسم: `{ "email", "password", "lang" }` — انظر `apiLogin`.
 */
export function authLoginUrl(lang: Lang): string {
  return authUrl('/login', lang)
}

export class AuthApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.name = 'AuthApiError'
    this.status = status
    this.body = body
  }
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) return {}
  try {
    return JSON.parse(text) as unknown
  } catch {
    return { message: text }
  }
}

function getErrorMessage(body: unknown): string {
  if (body && typeof body === 'object') {
    const b = body as ApiErrorBody & { message?: string }
    if (typeof b.message === 'string' && b.message) return b.message
    if (Array.isArray(b.details) && b.details.length) return b.details.join(' — ')
    if (typeof b.error === 'string' && b.error) return b.error
  }
  return 'Request failed'
}

async function postJson<T>(
  path: string,
  lang: Lang,
  payload: unknown,
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  const res = await fetch(authUrl(path, lang), {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  })
  const body = await parseBody(res)
  if (!res.ok) {
    throw new AuthApiError(getErrorMessage(body), res.status, body)
  }
  return body as T
}

async function getJson<T>(path: string, lang: Lang, token: string): Promise<T> {
  const res = await fetch(authUrl(path, lang), {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  })
  const body = await parseBody(res)
  if (!res.ok) {
    throw new AuthApiError(getErrorMessage(body), res.status, body)
  }
  return body as T
}

export type RegisterPayload = {
  firstName: string
  lastName: string
  email: string
  password: string
  phone: string
  lang: Lang
}

export async function apiRegister(
  lang: Lang,
  payload: RegisterPayload,
): Promise<AuthResponse> {
  return postJson<AuthResponse>('/register', lang, payload)
}

/** `POST` على `authLoginUrl(lang)` — نفس نقطة دخول المتجر ولوحة `/admin`. */
export async function apiLogin(
  lang: Lang,
  email: string,
  password: string,
): Promise<AuthResponse> {
  return postJson<AuthResponse>('/login', lang, { email, password, lang })
}

export async function apiForgotPassword(
  lang: Lang,
  email: string,
): Promise<ForgotPasswordResponse> {
  return postJson<ForgotPasswordResponse>('/forgot-password', lang, { email })
}

export async function apiResetPassword(
  lang: Lang,
  email: string,
  otp: string,
  newPassword: string,
): Promise<ResetPasswordResponse> {
  return postJson<ResetPasswordResponse>('/reset-password', lang, {
    email,
    otp,
    newPassword,
  })
}

export async function apiMe(
  lang: Lang,
  token: string,
): Promise<UserProfileResponse> {
  return getJson<UserProfileResponse>('/me', lang, token)
}
