import { addLocale, locale } from 'primereact/api'
import type { Lang } from '../types/home'

let arRegistered = false

/** Keep PrimeReact (Paginator, DataTable, …) labels aligned with storefront language. */
export function syncPrimeLocale(lang: Lang): void {
  if (!arRegistered) {
    addLocale('ar', {
      aria: {
        rowsPerPageLabel: 'عدد العناصر في الصفحة',
        firstPageLabel: 'الصفحة الأولى',
        lastPageLabel: 'الصفحة الأخيرة',
        nextPageLabel: 'التالي',
        prevPageLabel: 'السابق',
      },
    })
    arRegistered = true
  }
  locale(lang)
}
