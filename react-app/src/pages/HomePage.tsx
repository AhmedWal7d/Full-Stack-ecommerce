import { useLang } from '../context/LangContext'
import { useHomeData } from '../hooks/useHomeData'
import { MainSlider } from '../components/home/MainSlider'
import { CategorySlider } from '../components/home/CategorySlider'
import { ProductRailSection } from '../components/home/ProductRailSection'
import { MidBanners } from '../components/home/MidBanners'
import { HomeTrustBar } from '../components/layout/HomeTrustBar'
import { HomePromoStrip } from '../components/layout/HomePromoStrip'
import { msg } from '../i18n/translations'

export function HomePage() {
  const { lang } = useLang()
  const { data, loading, error } = useHomeData(lang)

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">{msg(lang).home.loadingAria}</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container-fluid raya-container py-5">
        <div className="alert alert-danger mb-0" role="alert">
          {error}
        </div>
      </div>
    )
  }

  if (!data) {
    return null
  }

  /** Same entities as admin `GET /api/admin/home/category-tiles`, exposed on home as `categorySlider`. */
  const categoryItems = data.categorySlider ?? []

  return (
    <div className="home-page bg-light pb-4">
      <div className="container-fluid raya-container pt-3 pt-md-4">
        <MainSlider slides={data.mainSlider} lang={lang} />
        <CategorySlider items={categoryItems} lang={lang} />
      </div>

      <div className="container-fluid raya-container">
        <ProductRailSection section={data.chosenForYou} lang={lang} />
        <ProductRailSection section={data.bestOffers} lang={lang} />
        <MidBanners banners={data.midBanners} lang={lang} />
        <ProductRailSection section={data.mostWanted} lang={lang} />
      </div>

      <HomePromoStrip lang={lang} />
      <HomeTrustBar lang={lang} />
    </div>
  )
}
