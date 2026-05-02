import type { Lang } from '../types/home'
import type { ApiErrorBody } from '../types/auth'
import type { CreatePaymentIntentResponse } from '../types/checkout'
import { CartApiError } from './cartApi'

function apiBase(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL as string | undefined
  return fromEnv?.replace(/\/$/, '') ?? ''
}

function withLang(path: string, lang: Lang): string {
  const sep = path.includes('?') ? '&' : '?'
  return `${apiBase()}${path}${sep}lang=${lang}`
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

function authHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  }
}

/** `POST /api/web/checkout/payment-intent?lang=` — يعيد رابط Stripe Checkout في `hostedCheckoutUrl`. */
export async function apiCreatePaymentIntent(
  lang: Lang,
  token: string,
): Promise<CreatePaymentIntentResponse> {
  const res = await fetch(withLang('/api/web/checkout/payment-intent', lang), {
    method: 'POST',
    headers: { ...authHeaders(token), 'Content-Type': 'application/json' },
    body: '{}',
  })
  const body = await parseBody(res)
  if (!res.ok) {
    throw new CartApiError(getErrorMessage(body), res.status, body)
  }
  const raw = body as Record<string, unknown>
  const hosted =
    typeof raw.hostedCheckoutUrl === 'string' && raw.hostedCheckoutUrl.length > 0
      ? raw.hostedCheckoutUrl
      : null
  if (!hosted) {
    throw new CartApiError('Missing checkout URL', res.status, body)
  }
  return {
    clientSecret: raw.clientSecret as string | null | undefined,
    publishableKey: String(raw.publishableKey ?? ''),
    amountMinor: Number(raw.amountMinor),
    currency: String(raw.currency ?? ''),
    hostedCheckoutUrl: hosted,
    sessionId: String(raw.sessionId ?? ''),
  }
}
