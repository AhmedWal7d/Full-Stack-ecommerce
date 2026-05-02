import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBox, faCircleInfo, faEnvelope, faFolderOpen, faGrip, faImages, faPanorama } from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../context/LangContext'
import {
  AdminApiError,
  adminListCategories,
  adminListCategoryTiles,
  adminListContactMessages,
  adminListMainSlides,
  adminListMidBanners,
  adminListProducts,
} from '../../api/adminApi'
import { pathWithLang } from '../../routing/langLink'
import { msg } from '../../i18n/translations'
import type { AdminCategoryRow } from '../../types/adminCategory'
import type { AdminContactMessageRow } from '../../types/adminContactMessage'
import type { AdminProductRow } from '../../types/adminProduct'
import { AdminDashboardCharts } from './AdminDashboardCharts'

export function AdminDashboardPage() {
  const { lang } = useLang()
  const { token } = useAuth()
  const t = msg(lang).admin

  const [products, setProducts] = useState<AdminProductRow[]>([])
  const [categories, setCategories] = useState<AdminCategoryRow[]>([])
  const [mainSlides, setMainSlides] = useState<unknown[]>([])
  const [categoryTiles, setCategoryTiles] = useState<unknown[]>([])
  const [midBanners, setMidBanners] = useState<unknown[]>([])
  const [messages, setMessages] = useState<AdminContactMessageRow[]>([])
  const [statsLoading, setStatsLoading] = useState(true)
  const [statsError, setStatsError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) {
      setStatsLoading(false)
      return
    }
    let cancelled = false
    void (async () => {
      setStatsLoading(true)
      setStatsError(null)
      try {
        const [p, c, s, tiles, mids, msgs] = await Promise.all([
          adminListProducts(lang, token),
          adminListCategories(lang, token),
          adminListMainSlides(lang, token),
          adminListCategoryTiles(lang, token),
          adminListMidBanners(lang, token),
          adminListContactMessages(lang, token),
        ])
        if (!cancelled) {
          setProducts(p)
          setCategories(c)
          setMainSlides(s)
          setCategoryTiles(tiles)
          setMidBanners(mids)
          setMessages(msgs)
        }
      } catch (e) {
        if (!cancelled) {
          const message = e instanceof AdminApiError ? e.message : t.loadError
          setStatsError(message)
        }
      } finally {
        if (!cancelled) setStatsLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [lang, token, t.loadError])

  const kpis = useMemo(() => {
    const contactUnread = messages.filter((m) => !m.read).length
    return {
      products: products.length,
      categories: categories.length,
      mainSlides: mainSlides.length,
      categoryTiles: categoryTiles.length,
      midBanners: midBanners.length,
      contactMessages: messages.length,
      contactUnread,
    }
  }, [products, categories, mainSlides, categoryTiles, midBanners, messages])

  const { categoryBarLabels, categoryBarCounts, uncategorizedCount } = useMemo(() => {
    const map = new Map<number, number>()
    let uncategorized = 0
    for (const p of products) {
      if (p.categoryId == null || p.categoryId <= 0) uncategorized++
      else map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1)
    }
    const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 18)
    const categoryBarLabels = sorted.map(([id]) => {
      const c = categories.find((x) => x.id === id)
      if (!c) return `#${id}`
      return lang === 'ar' ? c.titleAr || c.slug : c.titleEn || c.slug
    })
    const categoryBarCounts = sorted.map(([, n]) => n)
    return { categoryBarLabels, categoryBarCounts, uncategorizedCount: uncategorized }
  }, [products, categories, lang])

  const contentMixLabels = useMemo(
    () => [
      t.mixMainSlides,
      t.mixCategoryTiles,
      t.mixMidBanners,
      t.mixCategories,
      t.mixProducts,
      t.mixMessages,
    ],
    [t],
  )

  const contentMixCounts = useMemo(
    () => [
      kpis.mainSlides,
      kpis.categoryTiles,
      kpis.midBanners,
      kpis.categories,
      kpis.products,
      kpis.contactMessages,
    ],
    [kpis],
  )

  const chartT = useMemo(
    () => ({
      kpiProducts: t.kpiProducts,
      kpiCategories: t.kpiCategories,
      kpiContactInbox: t.kpiContactInbox,
      kpiUnread: t.kpiUnread,
      chartProductsByCategory: t.chartProductsByCategory,
      chartSiteContent: t.chartSiteContent,
      uncategorized: t.chartUncategorized,
    }),
    [t],
  )

  return (
    <div>
      <h1 className="h4 text-white fw-semibold mb-2">{t.dashboardTitle}</h1>
      <p className="text-white-50 small mb-2">{t.dashboardIntro}</p>
      <p className="text-white-50 small mb-4">{t.dashboardAnalyticsHint}</p>

      {statsError ? (
        <div className="alert alert-danger border-0 shadow-sm mb-4" role="alert">
          {statsError}
        </div>
      ) : null}

      {statsLoading ? (
        <div className="text-white-50 small mb-4 py-3">{t.dashboardStatsLoading}</div>
      ) : token ? (
        <AdminDashboardCharts
          lang={lang}
          kpis={kpis}
          categoryBarLabels={categoryBarLabels}
          categoryBarCounts={categoryBarCounts}
          uncategorizedCount={uncategorizedCount}
          contentMixLabels={contentMixLabels}
          contentMixCounts={contentMixCounts}
          t={chartT}
        />
      ) : null}

      <div className="row g-3">
        <div className="col-md-6 col-xl-3">
          <Link
            to={pathWithLang('/admin/main-slides', lang)}
            className="text-decoration-none d-block h-100"
          >
            <div className="card border-0 shadow-sm admin-content-card rounded-3 h-100">
              <div className="card-body">
                <h2 className="h6 fw-semibold mb-2 d-flex align-items-center gap-2">
                  <FontAwesomeIcon icon={faPanorama} className="text-secondary opacity-75" />
                  {t.mainSlidesTitle}
                </h2>
                <p className="text-secondary small mb-0">{t.mainSlidesCardHint}</p>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-md-6 col-xl-3">
          <Link
            to={pathWithLang('/admin/category-tiles', lang)}
            className="text-decoration-none d-block h-100"
          >
            <div className="card border-0 shadow-sm admin-content-card rounded-3 h-100">
              <div className="card-body">
                <h2 className="h6 fw-semibold mb-2 d-flex align-items-center gap-2">
                  <FontAwesomeIcon icon={faGrip} className="text-secondary opacity-75" />
                  {t.categoryTilesTitle}
                </h2>
                <p className="text-secondary small mb-0">{t.categoryTilesCardHint}</p>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-md-6 col-xl-3">
          <Link
            to={pathWithLang('/admin/mid-banners', lang)}
            className="text-decoration-none d-block h-100"
          >
            <div className="card border-0 shadow-sm admin-content-card rounded-3 h-100">
              <div className="card-body">
                <h2 className="h6 fw-semibold mb-2 d-flex align-items-center gap-2">
                  <FontAwesomeIcon icon={faImages} className="text-secondary opacity-75" />
                  {t.midBannersTitle}
                </h2>
                <p className="text-secondary small mb-0">{t.midBannersCardHint}</p>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-md-6 col-xl-3">
          <Link
            to={pathWithLang('/admin/categories', lang)}
            className="text-decoration-none d-block h-100"
          >
            <div className="card border-0 shadow-sm admin-content-card rounded-3 h-100">
              <div className="card-body">
                <h2 className="h6 fw-semibold mb-2 d-flex align-items-center gap-2">
                  <FontAwesomeIcon icon={faFolderOpen} className="text-secondary opacity-75" />
                  {t.categoriesTitle}
                </h2>
                <p className="text-secondary small mb-0">{t.categoriesCardHint}</p>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-md-6 col-xl-3">
          <Link
            to={pathWithLang('/admin/products', lang)}
            className="text-decoration-none d-block h-100"
          >
            <div className="card border-0 shadow-sm admin-content-card rounded-3 h-100">
              <div className="card-body">
                <h2 className="h6 fw-semibold mb-2 d-flex align-items-center gap-2">
                  <FontAwesomeIcon icon={faBox} className="text-secondary opacity-75" />
                  {t.productsTitle}
                </h2>
                <p className="text-secondary small mb-0">{t.productsCardHint}</p>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-md-6 col-xl-3">
          <Link
            to={pathWithLang('/admin/site-about', lang)}
            className="text-decoration-none d-block h-100"
          >
            <div className="card border-0 shadow-sm admin-content-card rounded-3 h-100">
              <div className="card-body">
                <h2 className="h6 fw-semibold mb-2 d-flex align-items-center gap-2">
                  <FontAwesomeIcon icon={faCircleInfo} className="text-secondary opacity-75" />
                  {t.siteAboutTitle}
                </h2>
                <p className="text-secondary small mb-0">{t.siteAboutCardHint}</p>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-md-6 col-xl-3">
          <Link
            to={pathWithLang('/admin/contact-messages', lang)}
            className="text-decoration-none d-block h-100"
          >
            <div className="card border-0 shadow-sm admin-content-card rounded-3 h-100">
              <div className="card-body">
                <h2 className="h6 fw-semibold mb-2 d-flex align-items-center gap-2">
                  <FontAwesomeIcon icon={faEnvelope} className="text-secondary opacity-75" />
                  {t.contactInboxTitle}
                </h2>
                <p className="text-secondary small mb-0">{t.contactInboxCardHint}</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
