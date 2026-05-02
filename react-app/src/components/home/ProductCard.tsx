import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCartPlus,
  faCodeCompare,
  faHeart,
  faStar,
} from '@fortawesome/free-solid-svg-icons'
import type { HomeProduct, Lang } from '../../types/home'
import { localized } from '../../utils/localized'
import { pathWithLang } from '../../routing/langLink'
import { msg } from '../../i18n/translations'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useFavorites } from '../../context/FavoritesContext'
import { CartApiError } from '../../api/cartApi'
import { FavoritesApiError } from '../../api/favoritesApi'

type Props = {
  product: HomeProduct
  lang: Lang
}

export function ProductCard({ product, lang }: Props) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { token } = useAuth()
  const { addToCart } = useCart()
  const { isFavorite, toggleFavorite } = useFavorites()
  const tc = msg(lang).cart
  const tw = msg(lang).wishlist
  const heartOn = isFavorite(product.id, product.wishlisted)
  const title = localized(product.titleAr, product.titleEn, lang)
  const brand = localized(product.categoryTitleAr, product.categoryTitleEn, lang)
  const currency = localized(product.currencyAr, product.currencyEn, lang)
  const discount = localized(
    product.discountPercentAr,
    product.discountPercentEn,
    lang,
  )
  const installment = localized(
    product.installmentSummaryAr,
    product.installmentSummaryEn,
    lang,
  )
  const promo = localized(product.promoFooterAr, product.promoFooterEn, lang)
  const categoryBadge =
    product.categoryBadgeAr && product.categoryBadgeEn
      ? localized(product.categoryBadgeAr, product.categoryBadgeEn, lang)
      : null
  const specialBadge =
    product.specialBadgeAr && product.specialBadgeEn
      ? localized(product.specialBadgeAr, product.specialBadgeEn, lang)
      : null

  const to = pathWithLang(product.productHref, lang)
  const a11y = msg(lang).a11y
  const locale = msg(lang).common.numberLocale

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!token) {
      toast.message(tw.loginToSave)
      navigate(pathWithLang('/login', lang), { state: { from: pathname } })
      return
    }
    const was = heartOn
    try {
      await toggleFavorite(product.id, product.wishlisted)
      toast.success(was ? tw.removed : tw.added)
    } catch (err) {
      const m = err instanceof FavoritesApiError ? err.message : tw.error
      toast.error(m)
    }
  }

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!token) {
      toast.message(tc.loginToAdd)
      navigate(pathWithLang('/login', lang), { state: { from: pathname } })
      return
    }
    try {
      await addToCart(product.id, 1)
      toast.success(tc.added)
    } catch (err) {
      const m = err instanceof CartApiError ? err.message : tc.error
      toast.error(m)
    }
  }

  return (
    <article className="card raya-product-card h-100 border shadow-none">
      <div className="card-body p-3 d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start mb-1">
          <button
            type="button"
            className={`btn btn-link p-0 lh-1 raya-card-icon-btn ${
              heartOn ? 'text-danger' : 'text-secondary'
            }`}
            aria-pressed={heartOn}
            aria-label={a11y.wishlist}
            onClick={handleToggleWishlist}
          >
            <FontAwesomeIcon icon={faHeart} />
          </button>
          <button
            type="button"
            className="btn btn-link p-0 lh-1 raya-card-icon-btn text-secondary"
            aria-label={a11y.compare}
          >
            <FontAwesomeIcon icon={faCodeCompare} />
          </button>
        </div>

        <Link
          to={to}
          className="raya-product-card__media ratio ratio-1x1 d-block mb-2 text-decoration-none"
        >
          <img
            src={product.imageUrl}
            alt=""
            className="object-fit-contain p-2"
            loading="lazy"
          />
        </Link>

        <div className="d-flex flex-wrap gap-1 mb-2">
          {categoryBadge ? (
            <span className="badge rounded-pill fw-normal raya-badge-raya">
              {categoryBadge}
            </span>
          ) : null}
          {specialBadge ? (
            <span className="badge rounded-pill fw-normal raya-badge-hot">
              {specialBadge}
            </span>
          ) : null}
        </div>

        <p className="raya-product-card__brand small text-secondary text-uppercase mb-1">
          {brand}
        </p>
        <Link
          to={to}
          className="raya-product-card__title text-dark text-decoration-none fw-semibold mb-2"
        >
          {title}
        </Link>

        <div className="d-flex align-items-center gap-1 small text-secondary mb-2">
          <FontAwesomeIcon icon={faStar} className="text-warning" />
          <span className="fw-medium text-dark">{product.rating.toFixed(1)}</span>
        </div>

        <div className="d-flex align-items-baseline flex-wrap gap-2 mb-1">
          <span className="raya-price-current fw-bold">
            {product.currentPrice.toLocaleString(locale)} {currency}
          </span>
          <span className="raya-price-old text-muted small">
            {product.originalPrice.toLocaleString(locale)} {currency}
          </span>
          <span className="raya-discount-pill">{discount}</span>
        </div>

        <p className="raya-installment small text-secondary mb-2">{installment}</p>
        <p className="raya-promo-line small fw-semibold mb-3">{promo}</p>
        <button
          type="button"
          className="raya-add-to-cart mt-auto w-100"
          onClick={handleAddToCart}
        >
          <span className="raya-add-to-cart__icon" aria-hidden>
            <FontAwesomeIcon icon={faCartPlus} />
          </span>
          <span className="raya-add-to-cart__label">{tc.addToCart}</span>
        </button>
      </div>
    </article>
  )
}
