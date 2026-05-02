/** Row from `GET /api/admin/products` (Product entity JSON). */
export type AdminProductRow = {
  id: number
  sku: string
  categoryId: number | null
  categoryTitleAr: string
  categoryTitleEn: string
  imageUrl: string
  titleAr: string
  titleEn: string
  currentPrice: number
  active: boolean
}

/** Minimal body matching admin API examples (create/update). */
export type AdminProductUpsert = {
  sku: string
  categoryId: number
  imageUrl: string
  titleAr: string
  titleEn: string
  currentPrice: number
}

function numPrice(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v
  if (typeof v === 'string' && v.trim()) {
    const n = Number.parseFloat(v)
    return Number.isFinite(n) ? n : null
  }
  return null
}

export function normalizeProductRow(x: unknown): AdminProductRow | null {
  if (!x || typeof x !== 'object') return null
  const o = x as Record<string, unknown>
  const id = typeof o.id === 'number' ? o.id : Number(o.id)
  if (!Number.isFinite(id)) return null
  const sku = typeof o.sku === 'string' ? o.sku : ''
  const imageUrl = typeof o.imageUrl === 'string' ? o.imageUrl : ''
  const titleAr = typeof o.titleAr === 'string' ? o.titleAr : ''
  const titleEn = typeof o.titleEn === 'string' ? o.titleEn : ''
  const price = numPrice(o.currentPrice)
  if (price === null) return null

  let categoryId: number | null = null
  let categoryTitleAr = ''
  let categoryTitleEn = ''
  const cat = o.category
  if (cat && typeof cat === 'object') {
    const c = cat as Record<string, unknown>
    const cid = typeof c.id === 'number' ? c.id : Number(c.id)
    if (Number.isFinite(cid)) categoryId = cid
    categoryTitleAr = typeof c.titleAr === 'string' ? c.titleAr : ''
    categoryTitleEn = typeof c.titleEn === 'string' ? c.titleEn : ''
  } else if (typeof o.categoryId === 'number' || typeof o.categoryId === 'string') {
    const cid = Number(o.categoryId)
    if (Number.isFinite(cid) && cid > 0) categoryId = cid
  }

  return {
    id,
    sku,
    categoryId,
    categoryTitleAr,
    categoryTitleEn,
    imageUrl,
    titleAr,
    titleEn,
    currentPrice: price,
    active: Boolean(o.active),
  }
}
