import type { Lang } from '../types/home'
import type { WebAboutResponse } from '../types/site'

function apiBase(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL as string | undefined
  return fromEnv?.replace(/\/$/, '') ?? ''
}

export async function fetchAbout(lang: Lang): Promise<WebAboutResponse> {
  const base = apiBase()
  const res = await fetch(`${base}/api/web/about?lang=${lang}`)
  if (!res.ok) {
    throw new Error(`About API failed: ${res.status}`)
  }
  return res.json() as Promise<WebAboutResponse>
}
