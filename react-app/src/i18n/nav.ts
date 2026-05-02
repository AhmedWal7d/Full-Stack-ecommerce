import type { Lang } from '../types/home'
import { msg } from './translations'

export function navStrings(lang: Lang) {
  return msg(lang).nav
}

export type NavCategory = { to: string; labelAr: string; labelEn: string }

export const navCategories: NavCategory[] = [
  { to: '/c/summer-offers', labelAr: 'عروض الصيف', labelEn: 'Summer offers' },
  { to: '/c/mobile-tablet', labelAr: 'موبايل وتابلت', labelEn: 'Mobile & tablet' },
  { to: '/c/tvs', labelAr: 'تليفزيونات', labelEn: 'TVs' },
  { to: '/c/large-appliances', labelAr: 'أجهزة كبيرة', labelEn: 'Large appliances' },
  { to: '/c/small-appliances', labelAr: 'أجهزة صغيرة', labelEn: 'Small appliances' },
  { to: '/c/kitchen', labelAr: 'أجهزة المطبخ', labelEn: 'Kitchen' },
  { to: '/c/computer', labelAr: 'كمبيوتر', labelEn: 'Computers' },
  { to: '/c/health-beauty', labelAr: 'الصحة والجمال', labelEn: 'Health & beauty' },
  { to: '/c/electronics', labelAr: 'إلكترونيات', labelEn: 'Electronics' },
  { to: '/c/home-tools', labelAr: 'أدوات المنزل', labelEn: 'Home tools' },
  { to: '/c/installment', labelAr: 'عروض تقسيطى', labelEn: 'Installments' },
]
