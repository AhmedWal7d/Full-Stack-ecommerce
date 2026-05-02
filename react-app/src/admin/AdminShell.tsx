import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBox,
  faCircleInfo,
  faEnvelope,
  faFolderOpen,
  faGrip,
  faHouse,
  faImage,
  faPanorama,
  faRightFromBracket,
  faStore,
} from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LangContext'
import { pathWithLang } from '../routing/langLink'
import { msg } from '../i18n/translations'
import { AdminLangToggle } from './AdminLangToggle'

export function AdminShell() {
  const { lang } = useLang()
  const navigate = useNavigate()
  const { logout, profile } = useAuth()
  const t = msg(lang).admin

  const onLogout = () => {
    logout()
    navigate(pathWithLang('/admin/login', lang), { replace: true })
  }

  return (
    <div className="admin-page min-vh-100 d-flex flex-column">
      <header className="admin-header border-bottom border-secondary border-opacity-25">
        <div className="container-fluid px-3 py-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-3">
            <Link to={pathWithLang('/admin', lang)} className="text-white text-decoration-none fw-semibold fs-5">
              {t.brand}
            </Link>
            <span className="text-white-50 small d-none d-sm-inline">
              {profile?.email}
            </span>
          </div>
          <div className="d-flex align-items-center gap-2 flex-wrap justify-content-end">
            <AdminLangToggle />
            <Link
              to={pathWithLang('/', lang)}
              className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-2"
            >
              <FontAwesomeIcon icon={faStore} className="fa-fw" />
              <span>{t.backToStore}</span>
            </Link>
            <button
              type="button"
              className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-2"
              onClick={onLogout}
            >
              <FontAwesomeIcon icon={faRightFromBracket} className="fa-fw" />
              <span>{t.logout}</span>
            </button>
          </div>
        </div>
      </header>
      <main className="flex-grow-1 container-fluid py-4">
        <div className="row g-4">
          <aside className="col-12 col-lg-2">
            <nav className="list-group admin-sidebar" aria-label={t.navAria}>
              <NavLink
                end
                to={pathWithLang('/admin', lang)}
                className={({ isActive }) =>
                  `list-group-item list-group-item-action border-0 d-flex align-items-center gap-2${isActive ? ' active' : ''}`
                }
              >
                <FontAwesomeIcon icon={faHouse} className="fa-fw admin-nav-ico" aria-hidden />
                <span>{t.navOverview}</span>
              </NavLink>
              <NavLink
                to={pathWithLang('/admin/main-slides', lang)}
                className={({ isActive }) =>
                  `list-group-item list-group-item-action border-0 d-flex align-items-center gap-2${isActive ? ' active' : ''}`
                }
              >
                <FontAwesomeIcon icon={faPanorama} className="fa-fw admin-nav-ico" aria-hidden />
                <span>{t.navMainSlides}</span>
              </NavLink>
              <NavLink
                to={pathWithLang('/admin/category-tiles', lang)}
                className={({ isActive }) =>
                  `list-group-item list-group-item-action border-0 d-flex align-items-center gap-2${isActive ? ' active' : ''}`
                }
              >
                <FontAwesomeIcon icon={faGrip} className="fa-fw admin-nav-ico" aria-hidden />
                <span>{t.navCategoryTiles}</span>
              </NavLink>
              <NavLink
                to={pathWithLang('/admin/mid-banners', lang)}
                className={({ isActive }) =>
                  `list-group-item list-group-item-action border-0 d-flex align-items-center gap-2${isActive ? ' active' : ''}`
                }
              >
                <FontAwesomeIcon icon={faImage} className="fa-fw admin-nav-ico" aria-hidden />
                <span>{t.navMidBanners}</span>
              </NavLink>
              <NavLink
                to={pathWithLang('/admin/categories', lang)}
                className={({ isActive }) =>
                  `list-group-item list-group-item-action border-0 d-flex align-items-center gap-2${isActive ? ' active' : ''}`
                }
              >
                <FontAwesomeIcon icon={faFolderOpen} className="fa-fw admin-nav-ico" aria-hidden />
                <span>{t.navCategories}</span>
              </NavLink>
              <NavLink
                to={pathWithLang('/admin/products', lang)}
                className={({ isActive }) =>
                  `list-group-item list-group-item-action border-0 d-flex align-items-center gap-2${isActive ? ' active' : ''}`
                }
              >
                <FontAwesomeIcon icon={faBox} className="fa-fw admin-nav-ico" aria-hidden />
                <span>{t.navProducts}</span>
              </NavLink>
              <NavLink
                to={pathWithLang('/admin/site-about', lang)}
                className={({ isActive }) =>
                  `list-group-item list-group-item-action border-0 d-flex align-items-center gap-2${isActive ? ' active' : ''}`
                }
              >
                <FontAwesomeIcon icon={faCircleInfo} className="fa-fw admin-nav-ico" aria-hidden />
                <span>{t.navSiteAbout}</span>
              </NavLink>
              <NavLink
                to={pathWithLang('/admin/contact-messages', lang)}
                className={({ isActive }) =>
                  `list-group-item list-group-item-action border-0 d-flex align-items-center gap-2${isActive ? ' active' : ''}`
                }
              >
                <FontAwesomeIcon icon={faEnvelope} className="fa-fw admin-nav-ico" aria-hidden />
                <span>{t.navContactInbox}</span>
              </NavLink>
            </nav>
          </aside>
          <div className="col-12 col-lg-10">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  )
}
