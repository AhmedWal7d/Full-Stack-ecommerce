import type { WebStoreCategory } from '../types/catalog'
import type { ProductDetailResponse } from '../types/productDetail'
import type { HomeProduct, Lang } from '../types/home'

function apiBase(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL as string | undefined
  return fromEnv?.replace(/\/$/, '') ?? ''
}

function normalizeProduct(raw: HomeProduct): HomeProduct {
  return {
    ...raw,
    categoryId: raw.categoryId ?? 0,
    rating: typeof raw.rating === 'number' ? raw.rating : Number(raw.rating),
    currentPrice: Number(raw.currentPrice),
    originalPrice: Number(raw.originalPrice),
  }
}

/** `GET /api/web/categories?lang=` */
export async function fetchWebCategories(lang: Lang): Promise<WebStoreCategory[]> {
  const base = apiBase()
  const res = await fetch(`${base}/api/web/categories?lang=${lang}`)
  if (!res.ok) {
    throw new Error(`Categories API failed: ${res.status}`)
  }
  return (await res.json()) as WebStoreCategory[]
}

/** `GET /api/web/products?lang=&categoryId=` — بدون `categoryId` يرجع كل المنتجات النشطة */
export async function fetchWebProducts(
  lang: Lang,
  categoryId?: number | null,
): Promise<HomeProduct[]> {
  const base = apiBase()
  const params = new URLSearchParams({ lang })
  if (categoryId != null && categoryId > 0) {
    params.set('categoryId', String(categoryId))
  }
  const res = await fetch(`${base}/api/web/products?${params.toString()}`)
  if (!res.ok) {
    throw new Error(`Products API failed: ${res.status}`)
  }
  const list = (await res.json()) as HomeProduct[]
  return Array.isArray(list) ? list.map(normalizeProduct) : []
}

export const WEB_SEARCH_MIN_CHARS = 2
const SEARCH_MAX_LIMIT = 50

/** `GET /api/web/search?lang=&q=&limit=` — منتجات نشطة تطابق الاسم أو SKU */
export async function fetchWebSearch(
  lang: Lang,
  q: string,
  limit = 24,
  signal?: AbortSignal,
): Promise<HomeProduct[]> {
  const trimmed = q.trim()
  if (trimmed.length < WEB_SEARCH_MIN_CHARS) {
    return []
  }
  const base = apiBase()
  const cap = Math.min(Math.max(1, limit), SEARCH_MAX_LIMIT)
  const params = new URLSearchParams({ lang, q: trimmed, limit: String(cap) })
  const res = await fetch(`${base}/api/web/search?${params.toString()}`, { signal })
  if (!res.ok) {
    throw new Error(`Search API failed: ${res.status}`)
  }
  const list = (await res.json()) as HomeProduct[]
  return Array.isArray(list) ? list.map(normalizeProduct) : []
}

/** `GET /api/web/products/slug/{slug}?lang=` — تفاصيل + منتجات ذات صلة */
export async function fetchProductDetailBySlug(
  lang: Lang,
  slug: string,
  signal?: AbortSignal,
): Promise<ProductDetailResponse> {
  const enc = encodeURIComponent(slug)
  const base = apiBase()
  const res = await fetch(`${base}/api/web/products/slug/${enc}?lang=${lang}`, { signal })
  if (res.status === 404) {
    throw new Error('NOT_FOUND')
  }
  if (!res.ok) {
    throw new Error(`Product detail failed: ${res.status}`)
  }
  const raw = (await res.json()) as ProductDetailResponse
  return {
    sku: raw.sku ?? null,
    categorySlug: raw.categorySlug ?? null,
    product: normalizeProduct(raw.product),
    related: Array.isArray(raw.related) ? raw.related.map(normalizeProduct) : [],
  }
}
