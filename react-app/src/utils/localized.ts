import type { Lang } from '../types/home'
import { repairUtf8Field } from './mojibake'

export function localized(ar: string, en: string, lang: Lang): string {
  const a = repairUtf8Field(ar)
  return lang === 'ar' ? a : en
}
