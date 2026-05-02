import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { AuthApiError, apiForgotPassword } from '../api/authApi'
import { useLang } from '../context/LangContext'
import { tAuth } from '../i18n/authUi'
import { msg } from '../i18n/translations'
import { pathWithLang } from '../routing/langLink'

export function ForgotPasswordPage() {
  const { lang } = useLang()
  const t = tAuth(lang)
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await apiForgotPassword(lang, email.trim())
      toast.success(res.message)
    } catch (err) {
      const errMsg =
        err instanceof AuthApiError ? err.message : msg(lang).common.forgotFailed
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
              <h1 className="h4 fw-bold text-dark mb-3">{t.forgotTitle}</h1>
              <p className="text-secondary small mb-4">{t.forgotIntro}</p>
              <form onSubmit={onSubmit}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="fp-email">
                    {t.email}
                  </label>
                  <input
                    id="fp-email"
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 mb-3"
                  disabled={busy}
                >
                  {busy ? t.loading : t.submitForgot}
                </button>
              </form>
              <div className="d-flex flex-column gap-2 small">
                <Link to={pathWithLang('/reset-password', lang)}>{t.linkReset}</Link>
                <Link to={pathWithLang('/login', lang)}>{t.linkLogin}</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
