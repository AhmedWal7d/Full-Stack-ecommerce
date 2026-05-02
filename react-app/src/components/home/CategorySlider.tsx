import { Link } from 'react-router-dom'
import type { CategorySlideItem, Lang } from '../../types/home'
import { localized } from '../../utils/localized'
import { pathWithLang } from '../../routing/langLink'
import { resolvePublicHref } from '../../utils/publicUrl'

type Props = {
  items: CategorySlideItem[]
  lang: Lang
}

 const SLIDER_THRESHOLD = 9

export function CategorySlider({ items, lang }: Props) {
  if (items.length === 0) {
    return null
  }

  const many = items.length > SLIDER_THRESHOLD

  return (
    <section className="mb-4">
      <div
        className={
          many
            ? 'raya-category-scroll d-flex gap-3 pb-2 flex-nowrap'
            : 'd-flex flex-wrap gap-3 justify-content-center justify-content-md-start pb-2'
        }
        style={many ? { scrollbarWidth: 'thin' } : undefined}
      >
        {items.map((item) => {
          const label = localized(item.titleAr, item.titleEn, lang)
          const path =
            item.slug && item.slug.length > 0
              ? `/c/${item.slug}`
              : `/c/category-${item.id}`
          const to = pathWithLang(path, lang)
          const imageUrl =
            item.imageUrl && item.imageUrl.length > 0
              ? resolvePublicHref(item.imageUrl)
              : `https://picsum.photos/seed/raya-cat-${item.id}/240/240`
          return (
            <Link
              key={item.id}
              to={to}
              className="text-decoration-none text-center flex-shrink-0 raya-category-item"
              style={{ width: '5.75rem' }}
            >
              <div
                className="rounded-circle bg-white border shadow-sm mx-auto mb-2 overflow-hidden"
                style={{ width: '5.25rem', height: '5.25rem' }}
              >
                <img
                  src={imageUrl}
                  alt=""
                  className="w-100 h-100 object-fit-cover"
                  loading="lazy"
                />
              </div>
              <span className="small text-dark text-truncate d-block">{label}</span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
