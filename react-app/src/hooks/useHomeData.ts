import { useEffect, useState } from 'react'
import { fetchHome } from '../api/fetchHome'
import { msg } from '../i18n/translations'
import type { HomeResponse, Lang } from '../types/home'

export function useHomeData(lang: Lang) {
  const [data, setData] = useState<HomeResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const json = await fetchHome(lang)
        if (!cancelled) {
          setData(json)
        }
      } catch (e) {
        if (!cancelled) {
          setData(null)
          setError(e instanceof Error ? e.message : msg(lang).home.loadFailed)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [lang])

  return { data, loading, error }
}
