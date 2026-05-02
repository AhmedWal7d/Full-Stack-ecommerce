import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { fetchWebSearch, WEB_SEARCH_MIN_CHARS } from '../api/fetchCatalog'
import { ProductCard } from '../components/home/ProductCard'
import { useLang } from '../context/LangContext'
import { msg } from '../i18n/translations'
import { pathWithLang } from '../routing/langLink'
import type { HomeProduct } from '../types/home'

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; products: HomeProduct[] }
  | { status: 'error'; message: string }

export function SearchPage() {
  const { lang } = useLang()
  const [params] = useSearchParams()
  const qRaw = params.get('q') ?? ''
  const q = useMemo(() => qRaw.trim(), [qRaw])
  const ps = msg(lang).pages.search
  const [state, setState] = useState<State>({ status: 'idle' })

  useEffect(() => {
    if (q.length < WEB_SEARCH_MIN_CHARS) {
      setState({ status: 'idle' })
      return
    }

    let cancelled = false
    setState({ status: 'loading' })
    void (async () => {
      try {
        const products = await fetchWebSearch(lang, q, 48)
        if (!cancelled) setState({ status: 'ready', products })
      } catch (e) {
        if (!cancelled) {
          setState({
            status: 'error',
            message: e instanceof Error ? e.message : ps.loadError,
          })
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [q, lang, ps.loadError])

  return (
    <div className="container-fluid raya-container py-4 py-md-5">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb mb-0">
          <li className="breadcrumb-item">
            <Link to={pathWithLang('/', lang)}>{msg(lang).common.home}</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {ps.title}
          </li>
        </ol>
      </nav>

      <h1 className="h4 fw-bold text-dark mb-1">{ps.title}</h1>
      {q.length >= WEB_SEARCH_MIN_CHARS ? (
        <p className="text-secondary mb-4">
          {ps.subtitle} «{q}»
        </p>
      ) : (
        <p className="text-secondary mb-4">{ps.emptyQuery}</p>
      )}

      {q.length < WEB_SEARCH_MIN_CHARS ? (
        <p className="small text-muted">{ps.hintMin}</p>
      ) : state.status === 'loading' ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">{ps.loading}</span>
          </div>
        </div>
      ) : state.status === 'error' ? (
        <div className="alert alert-danger" role="alert">
          {state.message}
        </div>
      ) : state.status === 'ready' && state.products.length === 0 ? (
        <p className="text-secondary">{ps.noResults}</p>
      ) : state.status === 'ready' ? (
        <div className="row g-3 g-md-4">
          {state.products.map((p) => (
            <div key={p.id} className="col-6 col-md-4 col-lg-3">
              <ProductCard product={p} lang={lang} />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
