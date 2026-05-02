/** سطر في السلة — يطابق `CartLineResponse` من الـ API */
export interface CartLine {
  lineId: number
  productId: number
  categoryId?: number | null
  categoryTitleAr?: string | null
  categoryTitleEn?: string | null
  sku?: string | null
  titleAr: string
  titleEn: string
  imageUrl: string
  unitPrice: number
  currencyAr: string
  currencyEn: string
  quantity: number
  lineTotal: number
}

export interface CartSnapshot {
  cartId: number
  lines: CartLine[]
  grandTotal: number
}
