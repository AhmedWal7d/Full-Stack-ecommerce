import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchWebCategories, fetchWebProducts } from '../api/fetchCatalog'
import { ProductCard } from '../components/home/ProductCard'
import { useLang } from '../context/LangContext'
import { msg } from '../i18n/translations'
import { pathWithLang } from '../routing/langLink'
import { localized } from '../utils/localized'
import type { HomeProduct } from '../types/home'

type LoadState =
  | { status: 'loading' }
  | { status: 'notFound' }
  | { status: 'error'; message: string }
  | { status: 'ready'; titleAr: string; titleEn: string; products: HomeProduct[] }

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>()
  const { lang } = useLang()
  const tc = msg(lang).catalog
  const [state, setState] = useState<LoadState>({ status: 'loading' })

  useEffect(() => {
    if (!slug) {
      setState({ status: 'notFound' })
      return
    }

    let cancelled = false
    const catalog = msg(lang).catalog

    void (async () => {
      setState({ status: 'loading' })
      try {
        const categories = await fetchWebCategories(lang).catch(() => [])

        const legacyMatch = /^category-(\d+)$/i.exec(slug)
        const legacyId = legacyMatch ? Number(legacyMatch[1]) : null

        let categoryId: number | null = null
        let titleAr = ''
        let titleEn = ''

        if (legacyId != null && !Number.isNaN(legacyId)) {
          categoryId = legacyId
          const c = categories.find((x) => x.id === legacyId)
          if (c) {
            titleAr = c.titleAr
            titleEn = c.titleEn
          }
        } else {
          const c = categories.find((x) => x.slug === slug)
          if (c) {
            categoryId = c.id
            titleAr = c.titleAr
            titleEn = c.titleEn
          }
        }

        if (categoryId == null) {
          if (!cancelled) setState({ status: 'notFound' })
          return
        }

        const products = await fetchWebProducts(lang, categoryId)
        if (cancelled) return

        if (!titleAr && products[0]) {
          titleAr = products[0].categoryTitleAr ?? catalog.fallbackTitleAr
          titleEn = products[0].categoryTitleEn ?? catalog.fallbackTitleEn
        }
        if (!titleAr) {
          titleAr = catalog.fallbackTitleAr
          titleEn = catalog.fallbackTitleEn
        }

        setState({
          status: 'ready',
          titleAr,
          titleEn,
          products,
        })
      } catch (e) {
        if (!cancelled) {
          setState({
            status: 'error',
            message: e instanceof Error ? e.message : catalog.loadError,
          })
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [slug, lang])

  if (state.status === 'loading') {
    return (
      <div className="container-fluid raya-container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">{tc.loading}</span>
        </div>
      </div>
    )
  }

  if (state.status === 'notFound') {
    return (
      <div className="container-fluid raya-container py-5">
        <p className="text-secondary text-center mb-4">{tc.notFound}</p>
        <div className="text-center">
          <Link to={pathWithLang('/', lang)} className="btn btn-primary">
            {msg(lang).common.home}
          </Link>
        </div>
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <div className="container-fluid raya-container py-5">
        <div className="alert alert-danger" role="alert">
          {state.message}
        </div>
        <Link to={pathWithLang('/', lang)} className="btn btn-outline-primary">
          {msg(lang).common.home}
        </Link>
      </div>
    )
  }

  const heading = localized(state.titleAr, state.titleEn, lang)

  return (
    <div className="container-fluid raya-container py-4 py-md-5">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb mb-0">
          <li className="breadcrumb-item">
            <Link to={pathWithLang('/', lang)}>{msg(lang).common.home}</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {heading}
          </li>
        </ol>
      </nav>

      <h1 className="h4 fw-bold text-dark mb-4">{heading}</h1>

      {state.products.length === 0 ? (
        <p className="text-secondary">{tc.noProducts}</p>
      ) : (
        <div className="row g-3 g-md-4">
          {state.products.map((p) => (
            <div key={p.id} className="col-6 col-md-4 col-lg-3">
              <ProductCard product={p} lang={lang} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
