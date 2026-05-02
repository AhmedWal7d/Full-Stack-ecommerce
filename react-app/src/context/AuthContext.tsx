import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useLang } from './LangContext'
import {
  apiLogin,
  apiMe,
  apiRegister,
  type RegisterPayload,
} from '../api/authApi'
import type { UserProfileResponse } from '../types/auth'
import { resolveAuthorityFromPayload } from '../auth/resolveAuthority'

const TOKEN_KEY = 'raya_auth_token'

type AuthContextValue = {
  token: string | null
  profile: UserProfileResponse | null
  loading: boolean
  /** يوجد جلسة (رمز محفوظ) — يُستخدم للعرض السريع في الـ navbar */
  isAuthenticated: boolean
  /** حساب مسؤول (لوحة التحكم) */
  isAdmin: boolean
  login: (email: string, password: string) => Promise<{ isAdmin: boolean }>
  register: (payload: Omit<RegisterPayload, 'lang'>) => Promise<void>
  logout: () => void
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { lang } = useLang()
  const [token, setToken] = useState<string | null>(() =>
    typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null,
  )
  const [profile, setProfile] = useState<UserProfileResponse | null>(null)
  const [loading, setLoading] = useState(!!token)

  const persistToken = useCallback((t: string | null) => {
    setToken(t)
    if (t) {
      localStorage.setItem(TOKEN_KEY, t)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!token) {
      setProfile(null)
      return
    }
    const me = await apiMe(lang, token)
    setProfile({ ...me, authority: resolveAuthorityFromPayload(me) })
  }, [lang, token])

  useEffect(() => {
    if (!token) {
      setProfile(null)
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    void (async () => {
      try {
        const me = await apiMe(lang, token)
        if (!cancelled) {
          setProfile({
            ...me,
            authority: resolveAuthorityFromPayload(me),
          })
        }
      } catch {
        if (!cancelled) {
          persistToken(null)
          setProfile(null)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [token, lang, persistToken])

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiLogin(lang, email, password)
      persistToken(res.token)
      let authority = resolveAuthorityFromPayload(res)
      setProfile({
        status: res.status,
        message: res.message,
        email: res.email,
        fullName: res.fullName,
        phone: '',
        authority,
      })
      try {
        const me = await apiMe(lang, res.token)
        authority = resolveAuthorityFromPayload({
          email: me.email ?? res.email,
          authority: me.authority ?? res.authority,
        })
        setProfile({
          ...me,
          authority,
        })
      } catch {
        /* keep minimal profile from login */
      }
      return { isAdmin: authority === 'ROLE_ADMIN' }
    },
    [lang, persistToken],
  )

  const register = useCallback(
    async (payload: Omit<RegisterPayload, 'lang'>) => {
      const res = await apiRegister(lang, { ...payload, lang })
      persistToken(res.token)
      setProfile({
        status: res.status,
        message: res.message,
        email: res.email,
        fullName: res.fullName,
        phone: payload.phone,
        authority: resolveAuthorityFromPayload(res),
      })
      try {
        const me = await apiMe(lang, res.token)
        setProfile({
          ...me,
          authority: resolveAuthorityFromPayload({
            email: me.email ?? res.email,
            authority: me.authority ?? res.authority,
          }),
        })
      } catch {
        /* ignore */
      }
    },
    [lang, persistToken],
  )

  const logout = useCallback(() => {
    persistToken(null)
    setProfile(null)
  }, [persistToken])

  const isAdmin = profile?.authority === 'ROLE_ADMIN'

  const value = useMemo(
    () => ({
      token,
      profile,
      loading,
      isAuthenticated: !!token,
      isAdmin,
      login,
      register,
      logout,
      refreshProfile,
    }),
    [token, profile, loading, isAdmin, login, register, logout, refreshProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
