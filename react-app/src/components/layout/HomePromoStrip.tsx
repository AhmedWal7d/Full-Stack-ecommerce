import { Link } from 'react-router-dom'
import type { Lang } from '../../types/home'
import { tPromo } from '../../i18n/homeStatic'
import { pathWithLang } from '../../routing/langLink'

type Props = {
  lang: Lang
}

export function HomePromoStrip({ lang }: Props) {
  const tiles = tPromo(lang)

  return (
    <section className="mb-4">
      <div className="container-fluid raya-container">
        <div className="raya-promo-scroll d-flex gap-3 pb-2">
          {tiles.map((tile, i) => (
            <Link
              key={`${tile.label}-${i}`}
              to={pathWithLang('/c/promos', lang)}
              className="raya-promo-tile flex-shrink-0 text-decoration-none text-white rounded-3 shadow-sm d-flex flex-column align-items-center justify-content-center text-center p-3"
              style={{
                width: '6.5rem',
                height: '6.5rem',
                background: tile.color,
              }}
            >
              <span className="fw-bold fs-5 lh-1 mb-1">{tile.label}</span>
              <span className="small opacity-90">{tile.sub}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
