import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LangContext'
import { tAuth } from '../i18n/authUi'
import { msg } from '../i18n/translations'
import { pathWithLang } from '../routing/langLink'

export function AccountPage() {
  const { lang } = useLang()
  const navigate = useNavigate()
  const { profile, logout, loading, token, isAdmin } = useAuth()
  const t = tAuth(lang)

  const onLogout = () => {
    logout()
    toast.success(msg(lang).common.signedOut)
    navigate(pathWithLang('/', lang), { replace: true })
  }

  if (token && loading) {
    return (
      <div className="container-fluid raya-container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">{t.loading}</span>
        </div>
      </div>
    )
  }

  if (!profile) {
    return null
  }

  return (
    <div className="container-fluid raya-container py-4 py-md-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-6">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4 p-md-5">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                <h1 className="h4 fw-bold text-dark mb-0">{t.accountTitle}</h1>
                <button type="button" className="btn btn-outline-danger btn-sm" onClick={onLogout}>
                  {t.logout}
                </button>
              </div>
              <dl className="row mb-0">
                <dt className="col-sm-4 text-secondary">{t.profileName}</dt>
                <dd className="col-sm-8">{profile.fullName}</dd>
                <dt className="col-sm-4 text-secondary">{t.profileEmail}</dt>
                <dd className="col-sm-8">{profile.email}</dd>
                <dt className="col-sm-4 text-secondary">{t.profilePhone}</dt>
                <dd className="col-sm-8">{profile.phone || '—'}</dd>
              </dl>
              <p className="small text-success mt-3 mb-0">{profile.message}</p>
              <div className="mt-4 d-flex flex-wrap gap-2">
                <Link to={pathWithLang('/', lang)} className="btn btn-primary">
                  {msg(lang).common.home}
                </Link>
                {isAdmin ? (
                  <Link to={pathWithLang('/admin', lang)} className="btn btn-outline-secondary">
                    {msg(lang).admin.openPanel}
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
