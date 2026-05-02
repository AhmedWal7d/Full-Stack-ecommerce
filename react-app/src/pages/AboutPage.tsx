import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchAbout } from '../api/fetchAbout'
import { useLang } from '../context/LangContext'
import { pathWithLang } from '../routing/langLink'
import { msg } from '../i18n/translations'
import type { WebAboutResponse } from '../types/site'

export function AboutPage() {
  const { lang } = useLang()
  const p = msg(lang).pages
  const [data, setData] = useState<WebAboutResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const json = await fetchAbout(lang)
        if (!cancelled) {
          setData(json)
          setError(null)
        }
      } catch {
        if (!cancelled) {
          setData(null)
          setError(p.about.loadError)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [lang, p.about.loadError])

  return (
    <div className="container-fluid raya-container py-4 py-md-5">
      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : !data ? (
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">…</span>
        </div>
      ) : (
        <article className="mx-auto" style={{ maxWidth: '42rem' }}>
          <h1 className="h3 fw-bold text-dark mb-4">{data.title}</h1>
          <div className="text-secondary" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.65 }}>
            {data.body}
          </div>
          <p className="mt-4 mb-0">
            <Link to={pathWithLang('/contact', lang)} className="btn btn-outline-primary btn-sm">
              {p.homeAbout.contactCta}
            </Link>
          </p>
        </article>
      )}
    </div>
  )
}
