import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { AuthApiError } from '../api/authApi'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LangContext'
import { tAuth } from '../i18n/authUi'
import { msg } from '../i18n/translations'
import { pathWithLang } from '../routing/langLink'

export function RegisterPage() {
  const { lang } = useLang()
  const { register } = useAuth()
  const navigate = useNavigate()
  const t = tAuth(lang)

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) {
      toast.error(msg(lang).common.passwordMismatch)
      return
    }
    setBusy(true)
    try {
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
      })
      toast.success(msg(lang).common.accountCreated)
      navigate(pathWithLang('/', lang), { replace: true })
    } catch (err) {
      const errMsg =
        err instanceof AuthApiError ? err.message : msg(lang).common.registerFailed
      toast.error(errMsg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container-fluid raya-container py-4 py-md-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-10 col-lg-6">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4 p-md-5">
              <h1 className="h4 fw-bold text-dark mb-4">{t.registerTitle}</h1>
              <form onSubmit={onSubmit}>
                <div className="row g-3 mb-2">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="reg-fn">
                      {t.firstName}
                    </label>
                    <input
                      id="reg-fn"
                      className="form-control"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="reg-ln">
                      {t.lastName}
                    </label>
                    <input
                      id="reg-ln"
                      className="form-control"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="reg-email">
                    {t.email}
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="reg-phone">
                    {t.phone}
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    className="form-control"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="reg-pw">
                    {t.password}
                  </label>
                  <input
                    id="reg-pw"
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="reg-pw2">
                    {t.confirmPassword}
                  </label>
                  <input
                    id="reg-pw2"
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
                  {busy ? t.loading : t.submitRegister}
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
