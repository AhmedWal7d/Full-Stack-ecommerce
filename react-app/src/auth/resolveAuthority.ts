import type { AuthResponse, UserProfileResponse } from '../types/auth'

const DEFAULT_BOOTSTRAP_ADMIN = 'admin@ecommerce.local'

/**
 * يحدد صلاحية المستخدم من استجابة الـ API.
 * إذا كان السيرفر قديماً ولا يُرجع `authority`، نستخدم بريد المسؤول الافتراضي من Spring (`app.admin.email`).
 */
export function resolveAuthorityFromPayload(
  payload: Pick<AuthResponse, 'email' | 'authority'> | Pick<UserProfileResponse, 'email' | 'authority'>,
): string {
  if (typeof payload.authority === 'string' && payload.authority.trim() !== '') {
    return payload.authority.trim()
  }
  const em = payload.email?.trim().toLowerCase() ?? ''
  const bootstrapAdmin =
    (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.trim().toLowerCase() ||
    DEFAULT_BOOTSTRAP_ADMIN
  if (em === bootstrapAdmin) {
    return 'ROLE_ADMIN'
  }
  return 'ROLE_USER'
}
