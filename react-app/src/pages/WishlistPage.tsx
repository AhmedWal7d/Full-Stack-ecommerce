import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { FavoritesApiError } from '../api/favoritesApi'
import { useFavorites } from '../context/FavoritesContext'
import { useLang } from '../context/LangContext'
import { msg } from '../i18n/translations'
import { pathWithLang } from '../routing/langLink'
import { localized } from '../utils/localized'

export function WishlistPage() {
  const { lang } = useLang()
  const tw = msg(lang).wishlist
  const { items, loading, removeFavorite } = useFavorites()
  const locale = msg(lang).common.numberLocale

  const onRemove = async (productId: number) => {
    try {
      await removeFavorite(productId)
      toast.success(tw.removed)
    } catch (e) {
      const errMsg = e instanceof FavoritesApiError ? e.message : tw.error
      toast.error(errMsg)
    }
  }

  if (loading && items.length === 0) {
    return (
      <div className="container-fluid raya-container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">{tw.loading}</span>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container-fluid raya-container py-5">
        <h1 className="h4 fw-bold text-dark mb-3">{tw.title}</h1>
        <p className="text-secondary mb-4">{tw.empty}</p>
        <Link to={pathWithLang('/', lang)} className="btn btn-primary">
          {tw.browse}
        </Link>
      </div>
    )
  }

  return (
    <div className="container-fluid raya-container py-4 py-md-5">
      <h1 className="h4 fw-bold text-dark mb-4">{tw.title}</h1>

      <div className="row g-3 g-md-4">
        {items.map((item) => {
          const title = localized(item.titleAr, item.titleEn, lang)
          const currency = localized(item.currencyAr, item.currencyEn, lang)
          const to = pathWithLang(item.productHref, lang)
          return (
            <div key={item.favoriteId} className="col-6 col-md-4 col-lg-3">
              <article className="card raya-product-card h-100 border shadow-none">
                <div className="card-body p-3 d-flex flex-column">
                  <Link
                    to={to}
                    className="raya-product-card__media ratio ratio-1x1 d-block mb-2 text-decoration-none"
                  >
                    <img
                      src={item.imageUrl}
                      alt=""
                      className="object-fit-contain p-2"
                      loading="lazy"
                    />
                  </Link>
                  <Link
                    to={to}
                    className="raya-product-card__title text-dark text-decoration-none fw-semibold mb-2"
                  >
                    {title}
                  </Link>
                  <p className="raya-price-current fw-bold mb-3">
                    {item.currentPrice.toLocaleString(locale)} {currency}
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm mt-auto"
                    onClick={() => void onRemove(item.productId)}
                  >
                    {tw.removeFromWishlist}
                  </button>
                </div>
              </article>
            </div>
          )
        })}
      </div>
    </div>
  )
}
