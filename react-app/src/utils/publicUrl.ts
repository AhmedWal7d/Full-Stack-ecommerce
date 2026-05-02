/** API origin (empty in dev when using Vite proxy for `/api` and `/uploads`). */
export function apiBase(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL as string | undefined
  return fromEnv?.replace(/\/$/, '') ?? ''
}

/**
 * Absolute URL for images and other files served from the API
 * (e.g. `/uploads/...` after admin upload). Leaves `http(s):` and `data:` unchanged.
 */
export function resolvePublicHref(href: string): string {
  const h = href.trim()
  if (!h) return ''
  if (/^(https?:|data:)/i.test(h)) return h
  if (h.startsWith('//')) return h
  const base = apiBase()
  const path = h.startsWith('/') ? h : `/${h}`
  if (!base) return path
  return `${base}${path}`
}
