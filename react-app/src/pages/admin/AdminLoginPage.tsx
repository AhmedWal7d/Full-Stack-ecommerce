import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { AuthApiError } from '../../api/authApi'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../context/LangContext'
import { msg } from '../../i18n/translations'
import { pathWithLang } from '../../routing/langLink'
import { AdminLangToggle } from '../../admin/AdminLangToggle'

const DEFAULT_ADMIN_EMAIL = 'admin@ecommerce.local'
const DEFAULT_ADMIN_PASSWORD = 'ChangeMe123!'

/** تسجيل الدخول عبر `POST` على `authLoginUrl(lang)` (= `{{baseUrl}}/api/auth/login?lang={{lang}}`). */
export function AdminLoginPage() {
  const { lang } = useLang()
  const navigate = useNavigate()
  const { login, logout, isAdmin, token } = useAuth()
  const t = msg(lang).admin

  const [email, setEmail] = useState(DEFAULT_ADMIN_EMAIL)
  const [password, setPassword] = useState(DEFAULT_ADMIN_PASSWORD)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (token && isAdmin) {
      navigate(pathWithLang('/admin', lang), { replace: true })
    }
  }, [token, isAdmin, lang, navigate])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const { isAdmin: admin } = await login(email.trim(), password)
      if (!admin) {
        logout()
        toast.error(t.notAdmin)
        setBusy(false)
        return
      }
      toast.success(t.welcome)
      navigate(pathWithLang('/admin', lang), { replace: true })
    } catch (err) {
      const m = err instanceof AuthApiError ? err.message : t.loginFailed
      toast.error(m)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin-page min-vh-100 d-flex align-items-center justify-content-center p-3">
      <div className="card shadow border-0 admin-login-card w-100" style={{ maxWidth: '420px' }}>
        <div className="card-body p-4 p-md-5">
          <div className="d-flex justify-content-end mb-3">
            <AdminLangToggle />
          </div>
          <h1 className="h4 fw-bold text-white mb-1">{t.loginTitle}</h1>
          <p className="small text-white-50 mb-4">{t.loginSubtitle}</p>
          <form onSubmit={onSubmit}>
            <div className="mb-3">
              <label className="form-label text-white-50 small" htmlFor="adm-email">
                {t.email}
              </label>
              <input
                id="adm-email"
                type="email"
                className="form-control"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="mb-4">
              <label className="form-label text-white-50 small" htmlFor="adm-pw">
                {t.password}
              </label>
              <input
                id="adm-pw"
                type="password"
                className="form-control"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-warning w-100 fw-semibold text-dark py-2" disabled={busy}>
              {busy ? t.loading : t.submit}
            </button>
          </form>
          <div className="text-center mt-3">
            <Link to={pathWithLang('/', lang)} className="small text-white-50">
              {t.backToStore}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
