import type { Lang } from '../types/home'
import type { ApiErrorBody } from '../types/auth'
import type { AdminMidBannerRow, AdminMidBannerUpsert } from '../types/adminMidBanner'
import { normalizeMidBannerRow } from '../types/adminMidBanner'
import type { AdminMainSlideRow, AdminMainSlideUpsert } from '../types/adminMainSlide'
import { normalizeMainSlideRow } from '../types/adminMainSlide'
import type { AdminCategoryRow, AdminCategoryUpsert } from '../types/adminCategory'
import { normalizeCategoryRow } from '../types/adminCategory'
import type { AdminCategoryTileRow, AdminCategoryTileUpsert } from '../types/adminCategoryTile'
import { normalizeCategoryTileRow } from '../types/adminCategoryTile'
import type { AdminProductRow, AdminProductUpsert } from '../types/adminProduct'
import { normalizeProductRow } from '../types/adminProduct'
import type { AdminSiteAboutRow, AdminSiteAboutUpsert } from '../types/adminSiteAbout'
import { normalizeSiteAboutRow } from '../types/adminSiteAbout'
import type { AdminContactMessageRow } from '../types/adminContactMessage'
import { normalizeContactMessageRow } from '../types/adminContactMessage'

function apiBase(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL as string | undefined
  return fromEnv?.replace(/\/$/, '') ?? ''
}

function withLang(path: string, lang: Lang): string {
  const sep = path.includes('?') ? '&' : '?'
  return `${apiBase()}${path}${sep}lang=${lang}`
}

export class AdminApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.name = 'AdminApiError'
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

async function adminRequest<T>(
  lang: Lang,
  token: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  path: string,
  body?: unknown,
): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  }
  const init: RequestInit = { method, headers }
  if (method === 'POST' || method === 'PUT') {
    headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body ?? {})
  }
  const res = await fetch(withLang(path, lang), init)
  const parsed: unknown = res.status === 204 ? undefined : await parseBody(res)
  if (!res.ok) {
    throw new AdminApiError(getErrorMessage(parsed), res.status, parsed)
  }
  if (res.status === 204) {
    return undefined as T
  }
  return parsed as T
}

/** `GET /api/admin/categories?lang=` */
export async function adminListCategories(lang: Lang, token: string): Promise<AdminCategoryRow[]> {
  const data = await adminRequest<unknown>(lang, token, 'GET', '/api/admin/categories')
  if (!Array.isArray(data)) return []
  const rows: AdminCategoryRow[] = []
  for (const item of data) {
    const row = normalizeCategoryRow(item)
    if (row) rows.push(row)
  }
  return rows
}

/** `POST /api/admin/categories?lang=` */
export async function adminCreateCategory(
  lang: Lang,
  token: string,
  body: AdminCategoryUpsert,
): Promise<AdminCategoryRow> {
  const data = await adminRequest<unknown>(lang, token, 'POST', '/api/admin/categories', body)
  const row = normalizeCategoryRow(data)
  if (!row) throw new AdminApiError('Invalid response', 500, data)
  return row
}

/** `PUT /api/admin/categories/:id?lang=` */
export async function adminUpdateCategory(
  lang: Lang,
  token: string,
  id: number,
  body: AdminCategoryUpsert,
): Promise<AdminCategoryRow> {
  const data = await adminRequest<unknown>(lang, token, 'PUT', `/api/admin/categories/${id}`, body)
  const row = normalizeCategoryRow(data)
  if (!row) throw new AdminApiError('Invalid response', 500, data)
  return row
}

/** `DELETE /api/admin/categories/:id?lang=` */
export async function adminDeleteCategory(lang: Lang, token: string, id: number): Promise<void> {
  await adminRequest<void>(lang, token, 'DELETE', `/api/admin/categories/${id}`)
}

/** `GET /api/admin/mid-banners?lang=` */
export async function adminListMidBanners(lang: Lang, token: string): Promise<AdminMidBannerRow[]> {
  const data = await adminRequest<unknown>(lang, token, 'GET', '/api/admin/mid-banners')
  if (!Array.isArray(data)) return []
  const rows: AdminMidBannerRow[] = []
  for (const item of data) {
    const row = normalizeMidBannerRow(item)
    if (row) rows.push(row)
  }
  return rows
}

/** `POST /api/admin/mid-banners?lang=` */
export async function adminCreateMidBanner(
  lang: Lang,
  token: string,
  body: AdminMidBannerUpsert,
): Promise<AdminMidBannerRow> {
  const data = await adminRequest<unknown>(lang, token, 'POST', '/api/admin/mid-banners', body)
  const row = normalizeMidBannerRow(data)
  if (!row) throw new AdminApiError('Invalid response', 500, data)
  return row
}

/** `PUT /api/admin/mid-banners/:id?lang=` */
export async function adminUpdateMidBanner(
  lang: Lang,
  token: string,
  id: number,
  body: AdminMidBannerUpsert,
): Promise<AdminMidBannerRow> {
  const data = await adminRequest<unknown>(lang, token, 'PUT', `/api/admin/mid-banners/${id}`, body)
  const row = normalizeMidBannerRow(data)
  if (!row) throw new AdminApiError('Invalid response', 500, data)
  return row
}

/** `DELETE /api/admin/mid-banners/:id?lang=` */
export async function adminDeleteMidBanner(lang: Lang, token: string, id: number): Promise<void> {
  await adminRequest<void>(lang, token, 'DELETE', `/api/admin/mid-banners/${id}`)
}

/** `GET /api/admin/home/main-slides?lang=` */
export async function adminListMainSlides(lang: Lang, token: string): Promise<AdminMainSlideRow[]> {
  const data = await adminRequest<unknown>(lang, token, 'GET', '/api/admin/home/main-slides')
  if (!Array.isArray(data)) return []
  const rows: AdminMainSlideRow[] = []
  for (const item of data) {
    const row = normalizeMainSlideRow(item)
    if (row) rows.push(row)
  }
  return rows
}

/** `POST /api/admin/home/main-slides?lang=` */
export async function adminCreateMainSlide(
  lang: Lang,
  token: string,
  body: AdminMainSlideUpsert,
): Promise<AdminMainSlideRow> {
  const data = await adminRequest<unknown>(lang, token, 'POST', '/api/admin/home/main-slides', body)
  const row = normalizeMainSlideRow(data)
  if (!row) throw new AdminApiError('Invalid response', 500, data)
  return row
}

/** `PUT /api/admin/home/main-slides/:id?lang=` */
export async function adminUpdateMainSlide(
  lang: Lang,
  token: string,
  id: number,
  body: AdminMainSlideUpsert,
): Promise<AdminMainSlideRow> {
  const data = await adminRequest<unknown>(lang, token, 'PUT', `/api/admin/home/main-slides/${id}`, body)
  const row = normalizeMainSlideRow(data)
  if (!row) throw new AdminApiError('Invalid response', 500, data)
  return row
}

/** `DELETE /api/admin/home/main-slides/:id?lang=` */
export async function adminDeleteMainSlide(lang: Lang, token: string, id: number): Promise<void> {
  await adminRequest<void>(lang, token, 'DELETE', `/api/admin/home/main-slides/${id}`)
}

/** `GET /api/admin/home/category-tiles?lang=` */
export async function adminListCategoryTiles(lang: Lang, token: string): Promise<AdminCategoryTileRow[]> {
  const data = await adminRequest<unknown>(lang, token, 'GET', '/api/admin/home/category-tiles')
  if (!Array.isArray(data)) return []
  const rows: AdminCategoryTileRow[] = []
  for (const item of data) {
    const row = normalizeCategoryTileRow(item)
    if (row) rows.push(row)
  }
  return rows
}

/** `POST /api/admin/home/category-tiles?lang=` */
export async function adminCreateCategoryTile(
  lang: Lang,
  token: string,
  body: AdminCategoryTileUpsert,
): Promise<AdminCategoryTileRow> {
  const data = await adminRequest<unknown>(lang, token, 'POST', '/api/admin/home/category-tiles', body)
  const row = normalizeCategoryTileRow(data)
  if (!row) throw new AdminApiError('Invalid response', 500, data)
  return row
}

/** `PUT /api/admin/home/category-tiles/:id?lang=` */
export async function adminUpdateCategoryTile(
  lang: Lang,
  token: string,
  id: number,
  body: AdminCategoryTileUpsert,
): Promise<AdminCategoryTileRow> {
  const data = await adminRequest<unknown>(lang, token, 'PUT', `/api/admin/home/category-tiles/${id}`, body)
  const row = normalizeCategoryTileRow(data)
  if (!row) throw new AdminApiError('Invalid response', 500, data)
  return row
}

/** `DELETE /api/admin/home/category-tiles/:id?lang=` */
export async function adminDeleteCategoryTile(lang: Lang, token: string, id: number): Promise<void> {
  await adminRequest<void>(lang, token, 'DELETE', `/api/admin/home/category-tiles/${id}`)
}

/** `GET /api/admin/products?lang=` */
export async function adminListProducts(lang: Lang, token: string): Promise<AdminProductRow[]> {
  const data = await adminRequest<unknown>(lang, token, 'GET', '/api/admin/products')
  if (!Array.isArray(data)) return []
  const rows: AdminProductRow[] = []
  for (const item of data) {
    const row = normalizeProductRow(item)
    if (row) rows.push(row)
  }
  return rows
}

/** `POST /api/admin/products?lang=` */
export async function adminCreateProduct(
  lang: Lang,
  token: string,
  body: AdminProductUpsert,
): Promise<AdminProductRow> {
  const data = await adminRequest<unknown>(lang, token, 'POST', '/api/admin/products', body)
  const row = normalizeProductRow(data)
  if (!row) throw new AdminApiError('Invalid response', 500, data)
  return row
}

/** `PUT /api/admin/products/:id?lang=` */
export async function adminUpdateProduct(
  lang: Lang,
  token: string,
  id: number,
  body: AdminProductUpsert,
): Promise<AdminProductRow> {
  const data = await adminRequest<unknown>(lang, token, 'PUT', `/api/admin/products/${id}`, body)
  const row = normalizeProductRow(data)
  if (!row) throw new AdminApiError('Invalid response', 500, data)
  return row
}

/** `DELETE /api/admin/products/:id?lang=` */
export async function adminDeleteProduct(lang: Lang, token: string, id: number): Promise<void> {
  await adminRequest<void>(lang, token, 'DELETE', `/api/admin/products/${id}`)
}

/** `GET /api/admin/site/about?lang=` */
export async function adminGetSiteAbout(lang: Lang, token: string): Promise<AdminSiteAboutRow> {
  const data = await adminRequest<unknown>(lang, token, 'GET', '/api/admin/site/about')
  const row = normalizeSiteAboutRow(data)
  if (!row) throw new AdminApiError('Invalid response', 500, data)
  return row
}

/** `PUT /api/admin/site/about?lang=` */
export async function adminUpdateSiteAbout(
  lang: Lang,
  token: string,
  body: AdminSiteAboutUpsert,
): Promise<AdminSiteAboutRow> {
  const data = await adminRequest<unknown>(lang, token, 'PUT', '/api/admin/site/about', body)
  const row = normalizeSiteAboutRow(data)
  if (!row) throw new AdminApiError('Invalid response', 500, data)
  return row
}

/** `GET /api/admin/contact-messages?lang=` */
export async function adminListContactMessages(lang: Lang, token: string): Promise<AdminContactMessageRow[]> {
  const data = await adminRequest<unknown>(lang, token, 'GET', '/api/admin/contact-messages')
  if (!Array.isArray(data)) return []
  const rows: AdminContactMessageRow[] = []
  for (const item of data) {
    const row = normalizeContactMessageRow(item)
    if (row) rows.push(row)
  }
  return rows
}

/** `PUT /api/admin/contact-messages/:id/read?lang=` */
export async function adminSetContactMessageRead(
  lang: Lang,
  token: string,
  id: number,
  read: boolean,
): Promise<AdminContactMessageRow> {
  const data = await adminRequest<unknown>(lang, token, 'PUT', `/api/admin/contact-messages/${id}/read`, { read })
  const row = normalizeContactMessageRow(data)
  if (!row) throw new AdminApiError('Invalid response', 500, data)
  return row
}

/** `POST /api/admin/uploads/image?lang=` (multipart field `file`) — returns public path e.g. `/uploads/…`. */
export async function adminUploadImage(lang: Lang, token: string, file: File): Promise<string> {
  const formData = new FormData()
  formData.append('file', file)
  const res = await fetch(withLang('/api/admin/uploads/image', lang), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  })
  const body = await parseBody(res)
  if (!res.ok) {
    throw new AdminApiError(getErrorMessage(body), res.status, body)
  }
  if (body && typeof body === 'object' && typeof (body as { url?: unknown }).url === 'string') {
    return (body as { url: string }).url
  }
  throw new AdminApiError('Invalid response', res.status, body)
}
