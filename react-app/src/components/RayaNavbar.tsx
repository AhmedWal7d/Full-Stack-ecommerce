import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faBars,
  faCartShopping,
  faEllipsisVertical,
  faGlobe,
  faHeart,
  faPercent,
  faUser,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { useLang } from '../context/LangContext'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useFavorites } from '../context/FavoritesContext'
import { navCategories, navStrings } from '../i18n/nav'
import { localized } from '../utils/localized'
import { pathWithLang } from '../routing/langLink'
import { msg } from '../i18n/translations'
import { NavbarSearch } from './NavbarSearch'

type CategoryLink = {
  to: string
  labelAr: string
  labelEn: string
  icon?: IconDefinition
}

const categories: CategoryLink[] = [
  {
    to: '/c/summer-offers',
    labelAr: 'عروض الصيف',
    labelEn: 'Summer offers',
    icon: faPercent,
  },
  ...navCategories.slice(1).map((c) => ({
    to: c.to,
    labelAr: c.labelAr,
    labelEn: c.labelEn,
  })),
]

/** عدد أقسام التصنيف الظاهرة مباشرة في الشريط؛ الباقي داخل «المزيد». */
const NAV_CAT_PRIMARY_COUNT = 9

function Logo({ compact }: { compact?: boolean }) {
  const { lang } = useLang()
  return (
    <NavLink
      to={pathWithLang('/', lang)}
      className="text-white text-decoration-none d-flex align-items-center gap-2 flex-shrink-0"
      end
    >
      <svg
        width={compact ? 34 : 40}
        height={compact ? 34 : 40}
        viewBox="0 0 40 40"
        aria-hidden
        className="flex-shrink-0"
      >
        <path
          fill="currentColor"
          d="M20 2L36 12v16L20 38 4 28V12L20 2zm0 4.5L8 13.2v13.6L20 33.5l12-6.7V13.2L20 6.5z"
        />
      </svg>
      <span
        className="lh-1"
        style={{
          fontSize: compact ? '1.15rem' : '1.35rem',
          letterSpacing: '0.1em',
          fontWeight: 800,
        }}
      >
        RAYA
      </span>
    </NavLink>
  )
}

export function RayaNavbar() {
  const { lang, setLang } = useLang()
  const navigate = useNavigate()
  const { isAuthenticated, logout } = useAuth()
  const { itemCount } = useCart()
  const { itemCount: favCount } = useFavorites()
  const nav = navStrings(lang)
  const otherLang = lang === 'ar' ? 'en' : 'ar'
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [compactNav, setCompactNav] = useState(false)
  const [catMoreOpen, setCatMoreOpen] = useState(false)
  const catMoreRef = useRef<HTMLDivElement>(null)
  const lastScrollY = useRef(0)

  const primaryCategories = categories.slice(0, NAV_CAT_PRIMARY_COUNT)
  const overflowCategories = categories.slice(NAV_CAT_PRIMARY_COUNT)

  useEffect(() => {
    if (!catMoreOpen) return
    const onDocMouseDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (catMoreRef.current && !catMoreRef.current.contains(t)) {
        setCatMoreOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCatMoreOpen(false)
    }
    document.addEventListener('mousedown', onDocMouseDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [catMoreOpen])

  useEffect(() => {
    const y0 = window.scrollY
    lastScrollY.current = y0
    setCompactNav(y0 >= 24)

    const onScroll = () => {
      const y = window.scrollY
      const prev = lastScrollY.current
      const delta = y - prev
      lastScrollY.current = y

      if (y < 24) {
        setCompactNav(false)
        return
      }
      if (delta > 8) {
        setCompactNav(true)
      } else if (delta < -8) {
        setCompactNav(false)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  const onLogout = useCallback(() => {
    logout()
    closeDrawer()
    toast.success(msg(lang).common.signedOut)
    navigate(pathWithLang('/', lang), { replace: true })
  }, [logout, closeDrawer, lang, navigate])

  const catClass = (isActive: boolean) =>
    ['raya-cat-link', isActive ? 'is-active' : ''].filter(Boolean).join(' ')

  return (
    <header
      className={[
        'text-white shadow-sm sticky-top raya-navbar-shell w-100',
        compactNav ? 'raya-navbar--scrolled' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="raya-topbar">
        <div className="container-fluid raya-container d-flex flex-wrap align-items-center justify-content-between gap-2 py-1">
          <div className="d-flex flex-wrap align-items-center gap-3 gap-md-4">
            <a className="raya-topbar-link" href="#">
              {nav.trackOrder}
            </a>
            <a className="raya-topbar-link" href="#">
              {nav.branches}
            </a>
            <NavLink className="raya-topbar-link" to={pathWithLang('/about', lang)}>
              {nav.aboutUs}
            </NavLink>
            <NavLink className="raya-topbar-link" to={pathWithLang('/contact', lang)}>
              {nav.contactUs}
            </NavLink>
          </div>
        </div>
      </div>

      <div className="raya-header-main">
        <div className="container-fluid raya-container">
          <div className="d-flex align-items-center gap-2 py-2 py-lg-3 raya-nav-main-row">
            <button
              type="button"
              className="btn btn-link text-white p-2 d-lg-none raya-nav-icon border-0"
              aria-label={nav.menuAria}
              onClick={() => setDrawerOpen(true)}
            >
              <FontAwesomeIcon icon={faBars} size="lg" />
            </button>

            <Logo compact />

            <NavbarSearch variant="desktop" />

            <div className="ms-auto d-flex align-items-center gap-1 gap-sm-2 flex-shrink-0">
              <button
                type="button"
                className="btn btn-link text-white text-decoration-none p-0 d-inline-flex align-items-center gap-1 small fw-semibold d-none d-sm-inline-flex"
                onClick={() => setLang(otherLang)}
              >
                <span className="raya-nav-icon border-0 bg-transparent">
                  <FontAwesomeIcon icon={faGlobe} />
                </span>
                <span>{nav.otherLang}</span>
              </button>

              <button
                type="button"
                className="btn btn-link d-sm-none text-white p-0 raya-nav-icon border-0"
                onClick={() => setLang(otherLang)}
                aria-label={nav.otherLang}
              >
                <FontAwesomeIcon icon={faGlobe} size="lg" />
              </button>

              <NavLink
                to={pathWithLang(isAuthenticated ? '/account' : '/login', lang)}
                className="raya-nav-icon text-decoration-none d-none d-sm-inline-flex"
                aria-label={isAuthenticated ? nav.accountAria : nav.login}
              >
                <FontAwesomeIcon icon={faUser} size="lg" />
              </NavLink>

              <NavLink
                to={pathWithLang(isAuthenticated ? '/wishlist' : '/login', lang)}
                className="raya-nav-icon text-decoration-none position-relative"
                aria-label={nav.wishlistAria}
              >
                <FontAwesomeIcon icon={faHeart} size="lg" />
                {isAuthenticated && favCount > 0 ? (
                  <span
                    className="position-absolute badge rounded-pill bg-danger border border-white border-2"
                    style={{
                      fontSize: '0.65rem',
                      minWidth: '1.15rem',
                      top: '-0.05rem',
                      insetInlineEnd: '-0.15rem',
                    }}
                  >
                    {favCount > 99 ? '99+' : favCount}
                  </span>
                ) : null}
              </NavLink>

              <NavLink
                to={pathWithLang(isAuthenticated ? '/account' : '/login', lang)}
                className="text-white text-decoration-none small fw-semibold d-none d-md-inline align-self-center px-1"
              >
                {isAuthenticated ? nav.accountAria : nav.login}
              </NavLink>

              {!isAuthenticated ? (
                <NavLink
                  to={pathWithLang('/register', lang)}
                  className="text-white text-decoration-none small d-none d-md-inline align-self-center px-1 opacity-90"
                >
                  {nav.register}
                </NavLink>
              ) : null}

              <NavLink
                to={pathWithLang('/cart', lang)}
                className="raya-nav-icon text-decoration-none position-relative"
                aria-label={nav.cartAria}
              >
                <FontAwesomeIcon icon={faCartShopping} size="lg" />
                {isAuthenticated && itemCount > 0 ? (
                  <span
                    className="position-absolute badge rounded-pill bg-danger border border-white border-2"
                    style={{
                      fontSize: '0.65rem',
                      minWidth: '1.15rem',
                      top: '-0.05rem',
                      insetInlineEnd: '-0.15rem',
                    }}
                  >
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                ) : null}
              </NavLink>
            </div>
          </div>

          <div className="d-md-none pb-2">
            <NavbarSearch variant="mobile" />
          </div>
        </div>
      </div>

      <div className="raya-cat-strip d-none d-lg-block border-bottom">
        <div className="container-fluid raya-container">
          <nav
            className="raya-cat-nav-row d-flex align-items-center py-2 gap-2"
            aria-label={nav.categoriesTitle}
          >
            <div className="raya-cat-scroll-inner d-flex align-items-center overflow-x-auto flex-grow-1 min-w-0">
              {primaryCategories.map((c) => (
                <NavLink
                  key={c.to}
                  to={pathWithLang(c.to, lang)}
                  className={({ isActive }) => catClass(isActive)}
                >
                  {c.icon ? (
                    <span className="d-inline-flex align-items-center gap-1">
                      <FontAwesomeIcon icon={c.icon} className="fa-xs" />
                      {localized(c.labelAr, c.labelEn, lang)}
                    </span>
                  ) : (
                    localized(c.labelAr, c.labelEn, lang)
                  )}
                </NavLink>
              ))}
              <NavLink to={pathWithLang('/about', lang)} className={({ isActive }) => catClass(isActive)}>
                {nav.aboutUs}
              </NavLink>
              <NavLink to={pathWithLang('/contact', lang)} className={({ isActive }) => catClass(isActive)}>
                {nav.contactUs}
              </NavLink>
            </div>
            {overflowCategories.length > 0 ? (
              <div
                className="raya-cat-more-wrap position-relative d-inline-flex align-items-center flex-shrink-0"
                ref={catMoreRef}
              >
                <button
                  type="button"
                  className={`${catClass(false)} raya-cat-more-btn btn btn-link border-0 p-0 d-inline-flex align-items-center gap-1`}
                  style={{ textDecoration: 'none' }}
                  aria-expanded={catMoreOpen}
                  aria-haspopup="true"
                  aria-label={nav.moreCategoriesAria}
                  onClick={() => setCatMoreOpen((o) => !o)}
                >
                  <FontAwesomeIcon icon={faEllipsisVertical} className="fa-sm" />
                  <span>{nav.more}</span>
                </button>
                {catMoreOpen ? (
                  <div
                    className="raya-nav-dropdown-menu raya-nav-dropdown-menu--cat text-start"
                    role="menu"
                  >
                    <div className="raya-nav-dropdown-header">{nav.moreCategoriesHeading}</div>
                    <div className="raya-nav-dropdown-body">
                      {overflowCategories.map((c) => (
                        <NavLink
                          key={c.to}
                          className="raya-nav-dropdown-item d-flex align-items-center gap-2 text-decoration-none"
                          to={pathWithLang(c.to, lang)}
                          onClick={() => setCatMoreOpen(false)}
                          role="menuitem"
                        >
                          {c.icon ? (
                            <>
                              <span className="raya-nav-dropdown-item__icon">
                                <FontAwesomeIcon icon={c.icon} className="fa-xs" />
                              </span>
                              <span>{localized(c.labelAr, c.labelEn, lang)}</span>
                            </>
                          ) : (
                            localized(c.labelAr, c.labelEn, lang)
                          )}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </nav>
        </div>
      </div>

      <div
        className={`raya-drawer-backdrop ${drawerOpen ? 'is-open' : ''}`}
        onClick={closeDrawer}
        aria-hidden={!drawerOpen}
      />
      <aside
        className={`raya-drawer ${drawerOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={nav.categoriesTitle}
        style={{ visibility: drawerOpen ? 'visible' : 'hidden' }}
      >
        <div className="raya-drawer-head d-flex align-items-center justify-content-between">
          <span>{nav.categoriesTitle}</span>
          <button
            type="button"
            className="btn btn-link text-white p-1 border-0"
            onClick={closeDrawer}
            aria-label={msg(lang).a11y.closeDrawer}
          >
            <FontAwesomeIcon icon={faXmark} size="lg" />
          </button>
        </div>
        <div className="flex-grow-1 overflow-y-auto">
          {categories.map((c) => (
            <NavLink
              key={c.to}
              to={pathWithLang(c.to, lang)}
              className="raya-drawer-link"
              onClick={closeDrawer}
            >
              {c.icon ? (
                <span className="d-inline-flex align-items-center gap-2">
                  <FontAwesomeIcon icon={c.icon} className="text-primary" />
                  {localized(c.labelAr, c.labelEn, lang)}
                </span>
              ) : (
                localized(c.labelAr, c.labelEn, lang)
              )}
            </NavLink>
          ))}
          <NavLink
            to={pathWithLang('/about', lang)}
            className="raya-drawer-link border-top border-secondary border-opacity-25"
            onClick={closeDrawer}
          >
            {nav.aboutUs}
          </NavLink>
          <NavLink to={pathWithLang('/contact', lang)} className="raya-drawer-link" onClick={closeDrawer}>
            {nav.contactUs}
          </NavLink>
          <NavLink
            to={pathWithLang('/login', lang)}
            className="raya-drawer-link"
            onClick={closeDrawer}
          >
            {nav.login}
          </NavLink>
          {!isAuthenticated ? (
            <NavLink
              to={pathWithLang('/register', lang)}
              className="raya-drawer-link"
              onClick={closeDrawer}
            >
              {nav.register}
            </NavLink>
          ) : (
            <NavLink
              to={pathWithLang('/account', lang)}
              className="raya-drawer-link"
              onClick={closeDrawer}
            >
              {nav.accountAria}
            </NavLink>
          )}
          <NavLink
            to={pathWithLang('/forgot-password', lang)}
            className="raya-drawer-link"
            onClick={closeDrawer}
          >
            {nav.forgotPassword}
          </NavLink>
          {isAuthenticated ? (
            <button
              type="button"
              className="raya-drawer-link btn btn-link text-start text-white w-100 border-0 rounded-0"
              onClick={onLogout}
            >
              {nav.logout}
            </button>
          ) : null}
        </div>
      </aside>
    </header>
  )
}
