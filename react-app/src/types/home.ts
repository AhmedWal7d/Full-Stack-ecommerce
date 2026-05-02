export type Lang = 'ar' | 'en'

export interface MainSlide {
  id: number
  imageUrl: string
  titleAr: string
  titleEn: string
  subtitleAr: string
  subtitleEn: string
  ctaLabelAr: string
  ctaLabelEn: string
  ctaHref: string
}

export interface CategorySlideItem {
  id: number
  /** صورة الدائرة؛ إن غابت يُستخدم بديل من الواجهة */
  imageUrl?: string
  /** رابط التصنيف في المتجر؛ إن غاب يُستخدم `category-{id}` */
  slug?: string
  titleAr: string
  titleEn: string
}

export interface HomeProduct {
  id: number
  categoryId?: number | null
  categoryTitleAr: string
  categoryTitleEn: string
  productHref: string
  wishlisted: boolean
  categoryBadgeAr?: string
  categoryBadgeEn?: string
  specialBadgeAr?: string
  specialBadgeEn?: string
  imageUrl: string
  rating: number
  titleAr: string
  titleEn: string
  currentPrice: number
  originalPrice: number
  currencyAr: string
  currencyEn: string
  discountPercentAr: string
  discountPercentEn: string
  installmentSummaryAr: string
  installmentSummaryEn: string
  promoFooterAr: string
  promoFooterEn: string
}

export interface ChosenForYouSection {
  sectionTitleAr: string
  sectionTitleEn: string
  ctaLabelAr: string
  ctaLabelEn: string
  ctaHref: string
  products: HomeProduct[]
}

export interface MidBanner {
  id: number
  imageUrl: string
  titleAr: string
  titleEn: string
  linkHref: string
}

export interface HomeResponse {
  mainSlider: MainSlide[]
  categorySlider: CategorySlideItem[]
  chosenForYou: ChosenForYouSection
  bestOffers: ChosenForYouSection
  mostWanted: ChosenForYouSection
  midBanners: MidBanner[]
}
