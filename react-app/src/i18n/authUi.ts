import type { Lang } from '../types/home'
import { msg } from './translations'

export function tAuth(lang: Lang) {
  return msg(lang).auth
}
