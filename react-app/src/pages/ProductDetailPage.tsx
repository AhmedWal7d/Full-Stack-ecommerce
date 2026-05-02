import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCartPlus,
  faHeart,
  faStar,
} from '@fortawesome/free-solid-svg-icons'
import { fetchProductDetailBySlug } from '../api/fetchCatalog'
import { CartApiError } from '../api/cartApi'
import { FavoritesApiError } from '../api/favoritesApi'
import { ProductRelatedSlider } from '../components/product/ProductRelatedSlider'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useFavorites } from '../context/FavoritesContext'
import { useLang } from '../context/LangContext'
import { msg } from '../i18n/translations'
import { pathWithLang } from '../routing/langLink'
import { localized } from '../utils/localized'
import { resolvePublicHref } from '../utils/publicUrl'
import type { HomeProduct } from '../types/home'
import type { ProductDetailResponse } from '../types/productDetail'

type LoadState =
  | { status: 'loading' }
  | { status: 'notFound' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: ProductDetailResponse }

export function ProductDetailPage() {
  const { slug: slugParam } = useParams<{ slug: string }>()
  const slug = useMemo(() => {
    if (!slugParam) return ''
    try {
      return decodeURIComponent(slugParam)
    } catch {
      return slugParam
    }
  }, [slugParam])

  const { lang } = useLang()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { token } = useAuth()
  const { addToCart } = useCart()
  const { isFavorite, toggleFavorite } = useFavorites()
  const tc = msg(lang).cart
  const tw = msg(lang).wishlist
  const tp = msg(lang).pages.product
  const locale = msg(lang).common.numberLocale
  const a11y = msg(lang).a11y
  const [state, setState] = useState<LoadState>({ status: 'loading' })

  useEffect(() => {
    if (!slug) {
      setState({ status: 'notFound' })
      return
    }
    const ac = new AbortController()
    setState({ status: 'loading' })
    void (async () => {
      try {
        const data = await fetchProductDetailBySlug(lang, slug, ac.signal)
        if (!ac.signal.aborted) setState({ status: 'ready', data })
      } catch (e) {
        if (ac.signal.aborted) return
        if (e instanceof Error && e.message === 'NOT_FOUND') {
          setState({ status: 'notFound' })
        } else {
          setState({
            status: 'error',
            message: e instanceof Error ? e.message : tp.loadError,
          })
        }
      }
    })()
    return () => ac.abort()
  }, [slug, lang, tp.loadError])

  const product: HomeProduct | null = state.status === 'ready' ? state.data.product : null

  useEffect(() => {
    if (!product) return
    const t = localized(product.titleAr, product.titleEn, lang)
    document.title = `${t} — RAYA`
    return () => {
      document.title = 'RAYA'
    }
  }, [product, lang])

  if (state.status === 'loading') {
    return (
      <div className="container-fluid raya-container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">{tp.loading}</span>
        </div>
      </div>
    )
  }

  if (state.status === 'notFound') {
    return (
      <div className="container-fluid raya-container py-5 text-center">
        <p className="text-secondary mb-4">{tp.notFound}</p>
        <Link to={pathWithLang('/', lang)} className="btn btn-primary">
          {msg(lang).common.home}
        </Link>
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

  const { data } = state
  const p = data.product
  const title = localized(p.titleAr, p.titleEn, lang)
  const brand = localized(p.categoryTitleAr, p.categoryTitleEn, lang)
  const currency = localized(p.currencyAr, p.currencyEn, lang)
  const discount = localized(p.discountPercentAr, p.discountPercentEn, lang)
  const installment = localized(p.installmentSummaryAr, p.installmentSummaryEn, lang)
  const promo = localized(p.promoFooterAr, p.promoFooterEn, lang)
  const categoryBadge =
    p.categoryBadgeAr && p.categoryBadgeEn
      ? localized(p.categoryBadgeAr, p.categoryBadgeEn, lang)
      : null
  const specialBadge =
    p.specialBadgeAr && p.specialBadgeEn
      ? localized(p.specialBadgeAr, p.specialBadgeEn, lang)
      : null
  const heartOn = isFavorite(p.id, p.wishlisted)
  const categoryCrumb =
    data.categorySlug != null && data.categorySlug.length > 0
      ? pathWithLang(`/c/${data.categorySlug}`, lang)
      : null

  const onWishlist = async () => {
    if (!token) {
      toast.message(tw.loginToSave)
      navigate(pathWithLang('/login', lang), { state: { from: pathname } })
      return
    }
    const was = heartOn
    try {
      await toggleFavorite(p.id, p.wishlisted)
      toast.success(was ? tw.removed : tw.added)
    } catch (err) {
      const m = err instanceof FavoritesApiError ? err.message : tw.error
      toast.error(m)
    }
  }

  const onAddCart = async () => {
    if (!token) {
      toast.message(tc.loginToAdd)
      navigate(pathWithLang('/login', lang), { state: { from: pathname } })
      return
    }
    try {
      await addToCart(p.id, 1)
      toast.success(tc.added)
    } catch (err) {
      const m = err instanceof CartApiError ? err.message : tc.error
      toast.error(m)
    }
  }

  const relatedSubtitle =
    brand.length > 0 ? tp.relatedHint.replace('{category}', brand) : null
  const categoryBrowseHref =
    data.categorySlug != null && data.categorySlug.length > 0
      ? pathWithLang(`/c/${data.categorySlug}`, lang)
      : null

  return (
    <div className="raya-product-detail-page">
      <div className="container-fluid raya-container py-4 py-md-5">
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb mb-0 raya-product-detail-breadcrumb rounded-pill px-3 py-2 d-inline-flex flex-wrap">
            <li className="breadcrumb-item">
              <Link to={pathWithLang('/', lang)}>{msg(lang).common.home}</Link>
            </li>
            {categoryCrumb ? (
              <li className="breadcrumb-item">
                <Link to={categoryCrumb}>{brand}</Link>
              </li>
            ) : null}
            <li className="breadcrumb-item active" aria-current="page">
              {title}
            </li>
          </ol>
        </nav>

        <div className="raya-product-detail card border-0 shadow mb-4 mb-md-5 overflow-hidden">
          <div className="row g-0 align-items-stretch">
            <div className="col-lg-6 raya-product-detail__gallery p-4 p-lg-5 d-flex align-items-center justify-content-center">
              <div className="raya-product-detail__visual w-100 ratio ratio-1x1">
                <img
                  src={resolvePublicHref(p.imageUrl)}
                  alt=""
                  className="object-fit-contain p-2 p-md-4"
                />
              </div>
            </div>
            <div className="col-lg-6 raya-product-detail__info p-4 p-lg-5 d-flex flex-column">
              <div className="d-flex flex-wrap gap-2 mb-3">
                {categoryBadge ? (
                  <span className="badge rounded-pill fw-semibold raya-badge-raya">{categoryBadge}</span>
                ) : null}
                {specialBadge ? (
                  <span className="badge rounded-pill fw-semibold raya-badge-hot">{specialBadge}</span>
                ) : null}
              </div>
              <p className="raya-product-detail__eyebrow small text-uppercase fw-bold mb-2">{brand}</p>
              <h1 className="raya-product-detail__title text-dark fw-bold mb-3">{title}</h1>
              <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
                <div className="raya-product-detail__rating d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2">
                  <FontAwesomeIcon icon={faStar} className="text-warning" />
                  <span className="fw-bold text-dark">{p.rating.toFixed(1)}</span>
                  <span className="small text-secondary border-start ps-2 ms-1">{tp.rating}</span>
                </div>
                {data.sku ? (
                  <span className="small text-muted">
                    {tp.sku}: <span className="font-monospace text-dark fw-semibold">{data.sku}</span>
                  </span>
                ) : null}
              </div>
              <div className="d-flex align-items-baseline flex-wrap gap-2 gap-md-3 mb-4">
                <span className="raya-price-current fw-bold raya-product-detail__price">
                  {p.currentPrice.toLocaleString(locale)} {currency}
                </span>
                {p.originalPrice > p.currentPrice ? (
                  <span className="raya-price-old text-muted fs-5">
                    {p.originalPrice.toLocaleString(locale)} {currency}
                  </span>
                ) : null}
                <span className="raya-discount-pill align-self-center">{discount}</span>
              </div>
              <div className="raya-product-detail__panel rounded-4 p-3 p-md-4 mb-3">
                <p className="small fw-bold text-primary mb-2">{tp.installment}</p>
                <p className="mb-0 text-dark lh-lg">{installment}</p>
              </div>
              <div className="raya-product-detail__panel raya-product-detail__panel--muted rounded-4 p-3 p-md-4 mb-4">
                <p className="small fw-bold text-secondary mb-2">{tp.promo}</p>
                <p className="mb-0 fw-semibold text-dark lh-lg">{promo}</p>
              </div>
              <p className="raya-product-detail__trust small text-muted mb-4">{tp.trust}</p>
              <div className="d-flex flex-wrap gap-2 mt-auto">
                <button
                  type="button"
                  className="btn btn-primary btn-lg px-4 px-md-5 fw-bold rounded-pill raya-product-detail__cta"
                  onClick={() => void onAddCart()}
                >
                  <FontAwesomeIcon icon={faCartPlus} className="me-2" aria-hidden />
                  {tc.addToCart}
                </button>
                <button
                  type="button"
                  className={`btn btn-lg rounded-pill px-4 border-2 raya-product-detail__wish ${
                    heartOn ? 'btn-danger text-white border-danger' : 'btn-outline-secondary'
                  }`}
                  aria-pressed={heartOn}
                  aria-label={a11y.wishlist}
                  onClick={() => void onWishlist()}
                >
                  <FontAwesomeIcon icon={faHeart} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {data.related.length > 0 ? (
          <ProductRelatedSlider
            products={data.related}
            lang={lang}
            title={tp.relatedTitle}
            subtitle={relatedSubtitle ?? undefined}
            categoryHref={categoryBrowseHref ?? undefined}
            seeCategoryLabel={categoryBrowseHref ? tp.seeCategory : undefined}
          />
        ) : null}
      </div>
    </div>
  )
}
