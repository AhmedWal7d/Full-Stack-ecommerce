/** Row from `GET /api/admin/home/main-slides` */
export type AdminMainSlideRow = {
  id: number
  imageUrl: string
  titleAr: string
  titleEn: string
  subtitleAr: string | null
  subtitleEn: string | null
  ctaLabelAr: string | null
  ctaLabelEn: string | null
  ctaHref: string | null
  sortOrder: number
  active: boolean
}

/** Body for POST/PUT main slides */
export type AdminMainSlideUpsert = {
  imageUrl: string
  titleAr: string
  titleEn: string
  subtitleAr?: string | null
  subtitleEn?: string | null
  ctaLabelAr?: string | null
  ctaLabelEn?: string | null
  ctaHref?: string | null
  sortOrder: number
  active: boolean
}

function optionalString(v: unknown): string | null {
  if (v == null) return null
  if (typeof v === 'string') return v
  return null
}

export function normalizeMainSlideRow(x: unknown): AdminMainSlideRow | null {
  if (!x || typeof x !== 'object') return null
  const o = x as Record<string, unknown>
  const id = typeof o.id === 'number' ? o.id : Number(o.id)
  if (!Number.isFinite(id)) return null
  const imageUrl = typeof o.imageUrl === 'string' ? o.imageUrl : ''
  const titleAr = typeof o.titleAr === 'string' ? o.titleAr : ''
  const titleEn = typeof o.titleEn === 'string' ? o.titleEn : ''
  const sortRaw = o.sortOrder
  const sortOrder =
    typeof sortRaw === 'number' && Number.isFinite(sortRaw) ? sortRaw : Number(sortRaw)
  const sortOrderFinal = Number.isFinite(sortOrder) ? sortOrder : 0
  return {
    id,
    imageUrl,
    titleAr,
    titleEn,
    subtitleAr: optionalString(o.subtitleAr),
    subtitleEn: optionalString(o.subtitleEn),
    ctaLabelAr: optionalString(o.ctaLabelAr),
    ctaLabelEn: optionalString(o.ctaLabelEn),
    ctaHref: optionalString(o.ctaHref),
    sortOrder: sortOrderFinal,
    active: Boolean(o.active),
  }
}
