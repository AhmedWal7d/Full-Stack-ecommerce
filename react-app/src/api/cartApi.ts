import type { Lang } from '../types/home'
import type { ApiErrorBody } from '../types/auth'
import type { CartSnapshot } from '../types/cart'

function apiBase(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL as string | undefined
  return fromEnv?.replace(/\/$/, '') ?? ''
}

function withLang(path: string, lang: Lang): string {
  const sep = path.includes('?') ? '&' : '?'
  return `${apiBase()}${path}${sep}lang=${lang}`
}

export class CartApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.name = 'CartApiError'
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

function normalizeCart(raw: CartSnapshot): CartSnapshot {
  return {
    cartId: Number(raw.cartId),
    grandTotal: Number(raw.grandTotal),
    lines: (raw.lines ?? []).map((line) => ({
      ...line,
      lineId: Number(line.lineId),
      productId: Number(line.productId),
      unitPrice: Number(line.unitPrice),
      quantity: Number(line.quantity),
      lineTotal: Number(line.lineTotal),
    })),
  }
}

function authHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  }
}

/** `GET /api/web/cart?lang=` */
export async function apiGetCart(lang: Lang, token: string): Promise<CartSnapshot> {
  const res = await fetch(withLang('/api/web/cart', lang), {
    headers: authHeaders(token),
  })
  const body = await parseBody(res)
  if (!res.ok) {
    throw new CartApiError(getErrorMessage(body), res.status, body)
  }
  return normalizeCart(body as CartSnapshot)
}

/** `POST /api/web/cart/items?lang=` */
export async function apiAddCartItem(
  lang: Lang,
  token: string,
  productId: number,
  quantity: number,
): Promise<CartSnapshot> {
  const res = await fetch(withLang('/api/web/cart/items', lang), {
    method: 'POST',
    headers: { ...authHeaders(token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, quantity }),
  })
  const body = await parseBody(res)
  if (!res.ok) {
    throw new CartApiError(getErrorMessage(body), res.status, body)
  }
  return normalizeCart(body as CartSnapshot)
}

/** `PUT /api/web/cart/items/{productId}?lang=` */
export async function apiUpdateCartItem(
  lang: Lang,
  token: string,
  productId: number,
  quantity: number,
): Promise<CartSnapshot> {
  const res = await fetch(withLang(`/api/web/cart/items/${productId}`, lang), {
    method: 'PUT',
    headers: { ...authHeaders(token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity }),
  })
  const body = await parseBody(res)
  if (!res.ok) {
    throw new CartApiError(getErrorMessage(body), res.status, body)
  }
  return normalizeCart(body as CartSnapshot)
}

/** `DELETE /api/web/cart/items/{productId}?lang=` */
export async function apiRemoveCartItem(
  lang: Lang,
  token: string,
  productId: number,
): Promise<CartSnapshot> {
  const res = await fetch(withLang(`/api/web/cart/items/${productId}`, lang), {
    method: 'DELETE',
    headers: authHeaders(token),
  })
  const body = await parseBody(res)
  if (!res.ok) {
    throw new CartApiError(getErrorMessage(body), res.status, body)
  }
  return normalizeCart(body as CartSnapshot)
}
