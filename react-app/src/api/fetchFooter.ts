import type { Lang } from '../types/home'
import type { WebFooterResponse } from '../types/footer'

function apiBase(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL as string | undefined
  return fromEnv?.replace(/\/$/, '') ?? ''
}

export async function fetchFooter(lang: Lang): Promise<WebFooterResponse> {
  const base = apiBase()
  const res = await fetch(`${base}/api/web/footer?lang=${lang}`)
  if (!res.ok) {
    throw new Error(`Footer API failed: ${res.status}`)
  }
  return res.json() as Promise<WebFooterResponse>
}
