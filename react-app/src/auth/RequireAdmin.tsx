import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LangContext'
import { pathWithLang } from '../routing/langLink'
import { msg } from '../i18n/translations'

type Props = {
  children: ReactNode
}

export function RequireAdmin({ children }: Props) {
  const { token, loading, isAdmin } = useAuth()
  const { lang } = useLang()
  const t = msg(lang).admin

  if (!token) {
    return <Navigate to={pathWithLang('/admin/login', lang)} replace />
  }

  if (loading) {
    return (
      <div className="admin-page d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-light" role="status">
          <span className="visually-hidden">{t.loading}</span>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return <Navigate to={pathWithLang('/', lang)} replace />
  }

  return <>{children}</>
}
