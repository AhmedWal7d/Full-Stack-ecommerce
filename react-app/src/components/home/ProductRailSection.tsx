import { useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons'
import type { ChosenForYouSection, Lang } from '../../types/home'
import { localized } from '../../utils/localized'
import { pathWithLang } from '../../routing/langLink'
import { msg } from '../../i18n/translations'
import { ProductCard } from './ProductCard'

type Props = {
  section: ChosenForYouSection
  lang: Lang
}

export function ProductRailSection({ section, lang }: Props) {
  const a11y = msg(lang).a11y
  const scrollerRef = useRef<HTMLDivElement | null>(null)

  const title = localized(section.sectionTitleAr, section.sectionTitleEn, lang)
  const cta = localized(section.ctaLabelAr, section.ctaLabelEn, lang)

  const scrollBy = useCallback((direction: 'prev' | 'next') => {
    const el = scrollerRef.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('.raya-product-slide')
    const gap = 16
    const step = card ? card.offsetWidth + gap : Math.round(el.clientWidth * 0.72)
    const delta = direction === 'next' ? step : -step
    el.scrollBy({ left: delta, behavior: 'smooth' })
  }, [])

  if (!section.products?.length) {
    return null
  }

  const ctaHref = section.ctaHref
  const showCta = Boolean(ctaHref && cta)

  return (
    <section className="raya-product-section mb-5">
      <div className="container-fluid raya-container">
        <h2 className="raya-product-section__title text-center text-dark fw-bold mb-4">
          {title}
        </h2>

        <div className="raya-product-slider-wrap position-relative">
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
            {section.products.map((p) => (
              <div key={p.id} className="raya-product-slide flex-shrink-0">
                <ProductCard product={p} lang={lang} />
              </div>
            ))}
          </div>
        </div>

        {showCta && ctaHref ? (
          <div className="text-center mt-4 pt-1">
            <Link
              to={pathWithLang(ctaHref, lang)}
              className="btn raya-view-all-pill btn-sm px-4 py-2 rounded-pill fw-bold d-inline-flex align-items-center gap-3"
            >
              <span>{cta}</span>
              <span className="raya-view-all-pill__icon d-inline-flex align-items-center justify-content-center rounded-circle">
                <FontAwesomeIcon
                  icon={lang === 'ar' ? faChevronLeft : faChevronRight}
                  className="small"
                />
              </span>
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  )
}
