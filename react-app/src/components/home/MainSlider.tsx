import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons'
import type { Lang, MainSlide } from '../../types/home'
import { localized } from '../../utils/localized'
import { pathWithLang } from '../../routing/langLink'
import { msg } from '../../i18n/translations'
import { resolvePublicHref } from '../../utils/publicUrl'

type Props = {
  slides: MainSlide[]
  lang: Lang
}

const AUTO_MS = 6000

export function MainSlider({ slides, lang }: Props) {
  const a11y = msg(lang).a11y
  const [index, setIndex] = useState(0)
  const count = slides.length

  const safeIndex = useMemo(
    () => (count === 0 ? 0 : ((index % count) + count) % count),
    [count, index],
  )

  const go = useCallback(
    (delta: number) => {
      if (count === 0) return
      setIndex((i) => (i + delta + count) % count)
    },
    [count],
  )

  useEffect(() => {
    if (count <= 1) return undefined
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % count)
    }, AUTO_MS)
    return () => window.clearInterval(id)
  }, [count])

  if (count === 0) {
    return null
  }

  const slide = slides[safeIndex]
  const title = localized(slide.titleAr, slide.titleEn, lang)
  const subtitle = localized(slide.subtitleAr, slide.subtitleEn, lang)
  const cta = localized(slide.ctaLabelAr, slide.ctaLabelEn, lang)

  return (
    <section className="mb-4" aria-roledescription="carousel">
      <div
        className="position-relative rounded-3 overflow-hidden shadow-sm bg-dark"
        style={{ aspectRatio: '16 / 7', minHeight: '220px' }}
      >
        <img
          src={resolvePublicHref(slide.imageUrl)}
          alt=""
          className="position-absolute top-0 start-0 w-100 h-100 object-fit-cover"
          loading={safeIndex === 0 ? 'eager' : 'lazy'}
        />
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{
            background:
              'linear-gradient(to top, rgba(0,0,0,0.72), rgba(0,0,0,0.15))',
          }}
        />

        <div className="position-relative h-100 d-flex flex-column justify-content-end p-3 p-md-4 p-lg-5 text-white">
          <div className="col-lg-7">
            <h3
              className="fw-bold mb-2"
              style={{ fontSize: 'clamp(1.35rem, 4.2vw, 2.35rem)' }}
            >
              {title}
            </h3>
            <p className="mb-3 mb-md-4 opacity-90 small d-none d-md-block">
              {subtitle}
            </p>
            <Link
              className="btn btn-warning text-dark fw-semibold px-4 rounded-pill"
              to={pathWithLang(slide.ctaHref, lang)}
            >
              {cta}
            </Link>
          </div>
        </div>

        <div className="position-absolute top-50 start-0 translate-middle-y ps-2 d-none d-md-block">
          <button
            type="button"
            className="btn btn-light btn-sm rounded-circle shadow"
            aria-label={a11y.prevSlide}
            onClick={() => go(-1)}
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>
        <div className="position-absolute top-50 end-0 translate-middle-y pe-2 d-none d-md-block">
          <button
            type="button"
            className="btn btn-light btn-sm rounded-circle shadow"
            aria-label={a11y.nextSlide}
            onClick={() => go(1)}
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
        </div>
      </div>

      {count > 1 ? (
        <div className="d-flex justify-content-center gap-2 mt-3">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={`rounded-pill border-0 p-0 ${
                i === safeIndex ? 'bg-primary' : 'bg-secondary-subtle'
              }`}
              style={{ width: i === safeIndex ? '2rem' : '0.5rem', height: '0.5rem' }}
              aria-label={`${i + 1}`}
              aria-current={i === safeIndex}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
