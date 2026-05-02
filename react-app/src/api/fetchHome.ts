import type { ChosenForYouSection, HomeResponse, Lang } from '../types/home'

function apiBase(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL as string | undefined
  return fromEnv?.replace(/\/$/, '') ?? ''
}

const emptyRail: ChosenForYouSection = {
  sectionTitleAr: '',
  sectionTitleEn: '',
  ctaLabelAr: '',
  ctaLabelEn: '',
  ctaHref: '',
  products: [],
}

export async function fetchHome(lang: Lang): Promise<HomeResponse> {
  const base = apiBase()
  const url = `${base}/api/web/home?lang=${lang}`
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Home API failed: ${res.status}`)
  }
  const data = (await res.json()) as HomeResponse
  return {
    ...data,
    bestOffers: data.bestOffers ?? emptyRail,
    mostWanted: data.mostWanted ?? emptyRail,
  }
}
