import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { AuthApiError } from '../api/authApi'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LangContext'
import { tAuth } from '../i18n/authUi'
import { msg } from '../i18n/translations'
import { pathWithLang } from '../routing/langLink'

export function LoginPage() {
  const { lang } = useLang()
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const t = tAuth(lang)
  const rawFrom = (location.state as { from?: string } | null)?.from
  const fromPath = rawFrom?.split('?')[0]
  const safeFrom =
    fromPath && fromPath !== '/login' && fromPath !== '/register' ? fromPath : null

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await login(email.trim(), password)
      toast.success(msg(lang).common.signedIn)
      navigate(safeFrom ? pathWithLang(safeFrom, lang) : pathWithLang('/', lang), {
        replace: true,
      })
    } catch (err) {
      const errMsg =
        err instanceof AuthApiError ? err.message : msg(lang).common.signInFailed
      toast.error(errMsg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container-fluid raya-container py-4 py-md-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4 p-md-5">
              <h1 className="h4 fw-bold text-dark mb-4">{t.loginTitle}</h1>
              <form onSubmit={onSubmit}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="login-email">
                    {t.email}
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    className="form-control"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="login-password">
                    {t.password}
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    className="form-control"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 mb-3"
                  disabled={busy}
                >
                  {busy ? t.loading : t.submitLogin}
                </button>
              </form>
              <div className="d-flex flex-column gap-2 small">
                <Link to={pathWithLang('/forgot-password', lang)}>{t.linkForgot}</Link>
                <Link to={pathWithLang('/register', lang)}>{t.linkRegister}</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
