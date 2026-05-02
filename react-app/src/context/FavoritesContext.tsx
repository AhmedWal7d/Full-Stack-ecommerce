import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { apiAddFavorite, apiListFavorites, apiRemoveFavorite } from '../api/favoritesApi'
import { useAuth } from './AuthContext'
import { useLang } from './LangContext'
import type { FavoriteItem } from '../types/favorites'

type FavoritesContextValue = {
  items: FavoriteItem[]
  loading: boolean
  /** اكتمل أول تحميل بعد وجود token (لدمج حالة القلب مع الـ API) */
  hydrated: boolean
  /** عدد العناصر في المفضلة (للشارة) */
  itemCount: number
  /** قبل التحميل الأول يمكن تمرير `hintFromApi` من المنتج (مثل `wishlisted`) */
  isFavorite: (productId: number, hintFromApi?: boolean) => boolean
  refreshFavorites: () => Promise<void>
  addFavorite: (productId: number) => Promise<void>
  removeFavorite: (productId: number) => Promise<void>
  /** `hintFromApi` يُستخدم قبل اكتمال التحميل (مثل `wishlisted` من الـ home) */
  toggleFavorite: (productId: number, hintFromApi?: boolean) => Promise<void>
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null)

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth()
  const { lang } = useLang()
  const [items, setItems] = useState<FavoriteItem[]>([])
  const [loading, setLoading] = useState(() => Boolean(token))
  const [hydrated, setHydrated] = useState(false)

  const refreshFavorites = useCallback(async () => {
    if (!token) {
      setItems([])
      setHydrated(false)
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const list = await apiListFavorites(lang, token)
      setItems(list)
      setHydrated(true)
    } catch {
      setItems([])
      setHydrated(true)
    } finally {
      setLoading(false)
    }
  }, [lang, token])

  useEffect(() => {
    void refreshFavorites()
  }, [refreshFavorites])

  const isFavorite = useCallback(
    (productId: number, hintFromApi?: boolean) => {
      if (items.some((i) => i.productId === productId)) return true
      if (!hydrated) return Boolean(hintFromApi)
      return false
    },
    [items, hydrated],
  )

  const addFavorite = useCallback(
    async (productId: number) => {
      if (!token) return
      const row = await apiAddFavorite(lang, token, productId)
      setItems((prev) => {
        if (prev.some((p) => p.productId === productId)) {
          return prev.map((p) => (p.productId === productId ? row : p))
        }
        return [...prev, row]
      })
    },
    [lang, token],
  )

  const removeFavorite = useCallback(
    async (productId: number) => {
      if (!token) return
      await apiRemoveFavorite(lang, token, productId)
      setItems((prev) => prev.filter((p) => p.productId !== productId))
    },
    [lang, token],
  )

  const toggleFavorite = useCallback(
    async (productId: number, hintFromApi?: boolean) => {
      const inList = items.some((i) => i.productId === productId)
      if (hydrated) {
        if (inList) await removeFavorite(productId)
        else await addFavorite(productId)
      } else {
        const on = inList || Boolean(hintFromApi)
        if (on) await removeFavorite(productId)
        else await addFavorite(productId)
      }
    },
    [items, hydrated, addFavorite, removeFavorite],
  )

  const itemCount = useMemo(() => items.length, [items])

  const value = useMemo(
    () => ({
      items,
      loading,
      hydrated,
      itemCount,
      isFavorite,
      refreshFavorites,
      addFavorite,
      removeFavorite,
      toggleFavorite,
    }),
    [
      items,
      loading,
      hydrated,
      itemCount,
      isFavorite,
      refreshFavorites,
      addFavorite,
      removeFavorite,
      toggleFavorite,
    ],
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext)
  if (!ctx) {
    throw new Error('useFavorites must be used within FavoritesProvider')
  }
  return ctx
}
