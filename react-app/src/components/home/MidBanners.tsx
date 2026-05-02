import { Link } from 'react-router-dom'
import type { Lang, MidBanner } from '../../types/home'
import { localized } from '../../utils/localized'
import { pathWithLang } from '../../routing/langLink'
import { resolvePublicHref } from '../../utils/publicUrl'

type Props = {
  banners: MidBanner[]
  lang: Lang
}

export function MidBanners({ banners, lang }: Props) {
  if (banners.length === 0) {
    return null
  }

  return (
    <section className="mb-5">
      <div className="row g-3">
        {banners.map((b) => {
          const title = localized(b.titleAr, b.titleEn, lang)
          return (
            <div key={b.id} className="col-12 col-md-6">
              <Link
                to={pathWithLang(b.linkHref, lang)}
                className="d-block rounded-3 overflow-hidden border shadow-sm bg-white text-decoration-none"
              >
                <div className="ratio ratio-21x9">
                  <img
                    src={resolvePublicHref(b.imageUrl)}
                    alt={title}
                    className="object-fit-cover"
                    loading="lazy"
                  />
                </div>
                <div className="p-2 p-md-3">
                  <span className="fw-semibold text-dark">{title}</span>
                </div>
              </Link>
            </div>
          )
        })}
      </div>
    </section>
  )
}
