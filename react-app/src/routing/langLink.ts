import type { Lang } from '../types/home'

/** Appends `lang` query for client routes (navbar, logo, etc.). */
export function pathWithLang(pathname: string, lang: Lang): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`
  const sep = clean.includes('?') ? '&' : '?'
  return `${clean}${sep}lang=${lang}`
}
