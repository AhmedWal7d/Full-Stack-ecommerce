import { useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons'
import type { HomeProduct, Lang } from '../../types/home'
import { msg } from '../../i18n/translations'
import { ProductCard } from '../home/ProductCard'

type Props = {
  products: HomeProduct[]
  lang: Lang
  /** عنوان القسم */
  title: string
  /** سطر تحت العنوان (مثلاً اسم التصنيف الحالي) */
  subtitle?: string | null
  /** رابط «عرض التصنيف» عند وجود slug */
  categoryHref?: string | null
  /** نص زر التصنيف */
  seeCategoryLabel?: string | null
}

export function ProductRelatedSlider({
  products,
  lang,
  title,
  subtitle,
  categoryHref,
  seeCategoryLabel,
}: Props) {
  const a11y = msg(lang).a11y
  const scrollerRef = useRef<HTMLDivElement | null>(null)

  const scrollBy = useCallback((direction: 'prev' | 'next') => {
    const el = scrollerRef.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('.raya-product-slide')
    const gap = 16
    const step = card ? card.offsetWidth + gap : Math.round(el.clientWidth * 0.72)
    const rtl =
      typeof document !== 'undefined' &&
      (document.documentElement.getAttribute('dir') === 'rtl' || getComputedStyle(el).direction === 'rtl')
    const forward = direction === 'next' ? step : -step
    const delta = rtl ? -forward : forward
    el.scrollBy({ left: delta, behavior: 'smooth' })
  }, [])

  if (!products.length) return null

  return (
    <section
      className="raya-product-detail-related raya-product-section mb-0"
      aria-labelledby="related-products-heading"
    >
      <div className="raya-product-detail-related__head d-flex flex-column flex-md-row flex-md-wrap align-items-md-end justify-content-md-between gap-3 mb-4">
        <div>
          <h2 id="related-products-heading" className="raya-product-section__title text-dark fw-bold mb-1">
            {title}
          </h2>
          {subtitle ? (
            <p className="text-secondary small mb-0 raya-product-detail-related__sub">{subtitle}</p>
          ) : null}
        </div>
        {categoryHref && seeCategoryLabel ? (
          <Link
            to={categoryHref}
            className="btn btn-outline-primary btn-sm rounded-pill fw-semibold align-self-start align-self-md-end d-inline-flex align-items-center gap-2"
          >
            {seeCategoryLabel}
            <FontAwesomeIcon
              icon={lang === 'ar' ? faChevronLeft : faChevronRight}
              className="small"
              aria-hidden
            />
          </Link>
        ) : null}
      </div>

      <div className="raya-product-slider-wrap position-relative raya-product-detail-related__wrap">
        <button
          type="button"
          className="raya-card-nav raya-card-nav--prev d-none d-sm-flex"
          aria-label={a11y.prevSlide}
          onClick={() => scrollBy('prev')}
        >
          <FontAwesomeIcon icon={faChevronRight} className="small" />
        </button>
        <button
          type="button"
          className="raya-card-nav raya-card-nav--next d-none d-sm-flex"
          aria-label={a11y.nextSlide}
          onClick={() => scrollBy('next')}
        >
          <FontAwesomeIcon icon={faChevronLeft} className="small" />
        </button>

        <div
          ref={scrollerRef}
          className="raya-product-slider raya-product-slider--no-scrollbar d-flex gap-3 pb-1"
        >
          {products.map((item) => (
            <div key={item.id} className="raya-product-slide flex-shrink-0">
              <ProductCard product={item} lang={lang} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
