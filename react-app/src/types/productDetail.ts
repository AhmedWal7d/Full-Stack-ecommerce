import type { HomeProduct } from './home'

export type ProductDetailResponse = {
  product: HomeProduct
  sku: string | null
  categorySlug: string | null
  related: HomeProduct[]
}
