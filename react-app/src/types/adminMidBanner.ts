/** Row from `GET /api/admin/mid-banners` */
export type AdminMidBannerRow = {
  id: number
  imageUrl: string
  titleAr: string | null
  titleEn: string | null
  linkHref: string | null
  sortOrder: number
  active: boolean
}

/** Body for `POST` / `PUT` mid-banners */
export type AdminMidBannerUpsert = {
  imageUrl: string
  titleAr?: string | null
  titleEn?: string | null
  linkHref?: string | null
  sortOrder: number
  active: boolean
}

function optionalString(v: unknown): string | null {
  if (v == null) return null
  if (typeof v === 'string') return v
  return null
}

export function normalizeMidBannerRow(x: unknown): AdminMidBannerRow | null {
  if (!x || typeof x !== 'object') return null
  const o = x as Record<string, unknown>
  const id = typeof o.id === 'number' ? o.id : Number(o.id)
  if (!Number.isFinite(id)) return null
  const imageUrl = typeof o.imageUrl === 'string' ? o.imageUrl : ''
  const sortRaw = o.sortOrder
  const sortOrder =
    typeof sortRaw === 'number' && Number.isFinite(sortRaw) ? sortRaw : Number(sortRaw)
  const sortOrderFinal = Number.isFinite(sortOrder) ? sortOrder : 0
  return {
    id,
    imageUrl,
    titleAr: optionalString(o.titleAr),
    titleEn: optionalString(o.titleEn),
    linkHref: optionalString(o.linkHref),
    sortOrder: sortOrderFinal,
    active: Boolean(o.active),
  }
}
