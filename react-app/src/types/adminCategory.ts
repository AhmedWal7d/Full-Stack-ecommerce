/** Row from `GET /api/admin/categories` */
export type AdminCategoryRow = {
  id: number
  slug: string
  titleAr: string
  titleEn: string
  sortOrder: number
  active: boolean
}

export type AdminCategoryUpsert = {
  slug: string
  titleAr: string
  titleEn: string
  sortOrder: number
  active: boolean
}

export function normalizeCategoryRow(x: unknown): AdminCategoryRow | null {
  if (!x || typeof x !== 'object') return null
  const o = x as Record<string, unknown>
  const id = typeof o.id === 'number' ? o.id : Number(o.id)
  if (!Number.isFinite(id)) return null
  const slug = typeof o.slug === 'string' ? o.slug : ''
  const titleAr = typeof o.titleAr === 'string' ? o.titleAr : ''
  const titleEn = typeof o.titleEn === 'string' ? o.titleEn : ''
  const sortRaw = o.sortOrder
  const sortOrder =
    typeof sortRaw === 'number' && Number.isFinite(sortRaw) ? sortRaw : Number(sortRaw)
  const sortOrderFinal = Number.isFinite(sortOrder) ? sortOrder : 0
  return {
    id,
    slug,
    titleAr,
    titleEn,
    sortOrder: sortOrderFinal,
    active: Boolean(o.active),
  }
}
