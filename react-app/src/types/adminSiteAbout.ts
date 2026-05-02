export type AdminSiteAboutRow = {
  id: number
  sectionTitleAr: string
  sectionTitleEn: string
  bodyAr: string
  bodyEn: string
}

export type AdminSiteAboutUpsert = {
  sectionTitleAr: string
  sectionTitleEn: string
  bodyAr: string
  bodyEn: string
}

export function normalizeSiteAboutRow(x: unknown): AdminSiteAboutRow | null {
  if (!x || typeof x !== 'object') return null
  const o = x as Record<string, unknown>
  const id = typeof o.id === 'number' ? o.id : Number(o.id)
  if (!Number.isFinite(id)) return null
  return {
    id,
    sectionTitleAr: typeof o.sectionTitleAr === 'string' ? o.sectionTitleAr : '',
    sectionTitleEn: typeof o.sectionTitleEn === 'string' ? o.sectionTitleEn : '',
    bodyAr: typeof o.bodyAr === 'string' ? o.bodyAr : '',
    bodyEn: typeof o.bodyEn === 'string' ? o.bodyEn : '',
  }
}
