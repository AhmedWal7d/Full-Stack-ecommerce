import type { Lang } from '../types/home'
import type { ApiErrorBody } from '../types/auth'
import type { FavoriteItem } from '../types/favorites'

function apiBase(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL as string | undefined
  return fromEnv?.replace(/\/$/, '') ?? ''
}

function withLang(path: string, lang: Lang): string {
  const sep = path.includes('?') ? '&' : '?'
  return `${apiBase()}${path}${sep}lang=${lang}`
}

export class FavoritesApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.name = 'FavoritesApiError'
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

function authHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  }
}

function normalizeItem(raw: FavoriteItem): FavoriteItem {
  return {
    ...raw,
    favoriteId: Number(raw.favoriteId),
    productId: Number(raw.productId),
    currentPrice: Number(raw.currentPrice),
  }
}

/** `GET /api/web/favorites?lang=` */
export async function apiListFavorites(lang: Lang, token: string): Promise<FavoriteItem[]> {
  const res = await fetch(withLang('/api/web/favorites', lang), {
    headers: authHeaders(token),
  })
  const body = await parseBody(res)
  if (!res.ok) {
    throw new FavoritesApiError(getErrorMessage(body), res.status, body)
  }
  const list = body as FavoriteItem[]
  return Array.isArray(list) ? list.map(normalizeItem) : []
}

/** `POST /api/web/favorites/{productId}?lang=` — 201 Created */
export async function apiAddFavorite(
  lang: Lang,
  token: string,
  productId: number,
): Promise<FavoriteItem> {
  const res = await fetch(withLang(`/api/web/favorites/${productId}`, lang), {
    method: 'POST',
    headers: authHeaders(token),
  })
  const body = await parseBody(res)
  if (!res.ok) {
    throw new FavoritesApiError(getErrorMessage(body), res.status, body)
  }
  return normalizeItem(body as FavoriteItem)
}

/** `DELETE /api/web/favorites/{productId}?lang=` — 204 No Content */
export async function apiRemoveFavorite(
  lang: Lang,
  token: string,
  productId: number,
): Promise<void> {
  const res = await fetch(withLang(`/api/web/favorites/${productId}`, lang), {
    method: 'DELETE',
    headers: authHeaders(token),
  })
  if (res.status === 204 || res.ok) {
    return
  }
  const body = await parseBody(res)
  throw new FavoritesApiError(getErrorMessage(body), res.status, body)
}
