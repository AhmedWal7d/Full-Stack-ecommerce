import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  apiAddCartItem,
  apiGetCart,
  apiRemoveCartItem,
  apiUpdateCartItem,
} from '../api/cartApi'
import { useAuth } from './AuthContext'
import { useLang } from './LangContext'
import type { CartSnapshot } from '../types/cart'

const emptyCart: CartSnapshot = { cartId: 0, lines: [], grandTotal: 0 }

type CartContextValue = {
  cart: CartSnapshot
  loading: boolean
  /** عدد الأصناف المختلفة في السلة (عدد الأسطر) — للشارة، بدون جمع الكميات */
  itemCount: number
  refreshCart: () => Promise<void>
  addToCart: (productId: number, quantity?: number) => Promise<void>
  updateQuantity: (productId: number, quantity: number) => Promise<void>
  removeItem: (productId: number) => Promise<void>
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth()
  const { lang } = useLang()
  const [cart, setCart] = useState<CartSnapshot>(emptyCart)
  const [loading, setLoading] = useState(() => Boolean(token))

  const refreshCart = useCallback(async () => {
    if (!token) {
      setCart(emptyCart)
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const next = await apiGetCart(lang, token)
      setCart(next)
    } catch {
      setCart(emptyCart)
    } finally {
      setLoading(false)
    }
  }, [lang, token])

  useEffect(() => {
    void refreshCart()
  }, [refreshCart])

  const addToCart = useCallback(
    async (productId: number, quantity = 1) => {
      if (!token) return
      const next = await apiAddCartItem(lang, token, productId, quantity)
      setCart(next)
    },
    [lang, token],
  )

  const updateQuantity = useCallback(
    async (productId: number, quantity: number) => {
      if (!token) return
      const next = await apiUpdateCartItem(lang, token, productId, quantity)
      setCart(next)
    },
    [lang, token],
  )

  const removeItem = useCallback(
    async (productId: number) => {
      if (!token) return
      const next = await apiRemoveCartItem(lang, token, productId)
      setCart(next)
    },
    [lang, token],
  )

  const itemCount = useMemo(() => cart.lines.length, [cart.lines])

  const value = useMemo(
    () => ({
      cart,
      loading,
      itemCount,
      refreshCart,
      addToCart,
      updateQuantity,
      removeItem,
    }),
    [cart, loading, itemCount, refreshCart, addToCart, updateQuantity, removeItem],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider')
  }
  return ctx
}
