import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LangContext'
import { pathWithLang } from '../routing/langLink'
import { tAuth } from '../i18n/authUi'

type Props = {
  children: ReactNode
}

export function RequireAuth({ children }: Props) {
  const { token, loading } = useAuth()
  const { lang } = useLang()
  const location = useLocation()
  const t = tAuth(lang)

  if (!token) {
    return (
      <Navigate
        to={pathWithLang('/login', lang)}
        replace
        state={{ from: location.pathname }}
      />
    )
  }

  if (loading) {
    return (
      <div className="container-fluid raya-container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">{t.loading}</span>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
