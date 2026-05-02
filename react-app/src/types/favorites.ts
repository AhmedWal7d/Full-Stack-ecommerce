/** عنصر من `GET /api/web/favorites` — يطابق `FavoriteItemDto` */
export interface FavoriteItem {
  favoriteId: number
  productId: number
  categoryId?: number | null
  categoryTitleAr?: string | null
  categoryTitleEn?: string | null
  sku?: string | null
  titleAr: string
  titleEn: string
  imageUrl: string
  currentPrice: number
  currencyAr: string
  currencyEn: string
  productHref: string
}
