/** Row from `GET /api/admin/home/category-tiles` */
export type AdminCategoryTileRow = {
  id: number
  imageUrl: string
  titleAr: string
  titleEn: string
  sortOrder: number
  active: boolean
}

export type AdminCategoryTileUpsert = {
  imageUrl: string
  titleAr: string
  titleEn: string
  sortOrder: number
  active: boolean
}

export function normalizeCategoryTileRow(x: unknown): AdminCategoryTileRow | null {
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
    sortOrder: sortOrderFinal,
    active: Boolean(o.active),
  }
}
