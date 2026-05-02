import { Link } from 'react-router-dom'
import type { Lang } from '../../types/home'
import { pathWithLang } from '../../routing/langLink'

type Props = {
  title: string
  ctaLabel?: string
  ctaHref?: string
  lang: Lang
}

export function SectionHeader({ title, ctaLabel, ctaHref, lang }: Props) {
  return (
    <div className="d-flex align-items-center justify-content-between gap-3 mb-3 mb-md-4">
      <h2 className="h4 fw-bold text-dark mb-0">{title}</h2>
      {ctaLabel && ctaHref ? (
        <Link
          className="btn btn-sm btn-outline-primary rounded-pill"
          to={pathWithLang(ctaHref, lang)}
        >
          {ctaLabel}
        </Link>
      ) : null}
    </div>
  )
}
