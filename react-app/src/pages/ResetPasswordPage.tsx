import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { AuthApiError, apiResetPassword } from '../api/authApi'
import { useLang } from '../context/LangContext'
import { tAuth } from '../i18n/authUi'
import { msg } from '../i18n/translations'
import { pathWithLang } from '../routing/langLink'

export function ResetPasswordPage() {
  const { lang } = useLang()
  const navigate = useNavigate()
  const t = tAuth(lang)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirm) {
      toast.error(msg(lang).common.passwordMismatch)
      return
    }
    setBusy(true)
    try {
      const res = await apiResetPassword(lang, email.trim(), otp.trim(), newPassword)
      toast.success(res.message)
      navigate(pathWithLang('/login', lang), { replace: true })
    } catch (err) {
      const errMsg =
        err instanceof AuthApiError ? err.message : msg(lang).common.resetFailed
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
              <h1 className="h4 fw-bold text-dark mb-4">{t.resetTitle}</h1>
              <form onSubmit={onSubmit}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="rp-email">
                    {t.email}
                  </label>
                  <input
                    id="rp-email"
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="rp-otp">
                    {t.otp}
                  </label>
                  <input
                    id="rp-otp"
                    className="form-control"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="rp-np">
                    {t.newPassword}
                  </label>
                  <input
                    id="rp-np"
                    type="password"
                    className="form-control"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="rp-np2">
                    {t.confirmPassword}
                  </label>
                  <input
                    id="rp-np2"
                    type="password"
                    className="form-control"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                    minLength={8}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 mb-3"
                  disabled={busy}
                >
                  {busy ? t.loading : t.submitReset}
                </button>
              </form>
              <Link to={pathWithLang('/login', lang)} className="small">
                {t.linkLogin}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
