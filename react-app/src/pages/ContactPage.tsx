import { useState, type FormEvent } from 'react'
import { postContact } from '../api/postContact'
import { useLang } from '../context/LangContext'
import { msg } from '../i18n/translations'
import { toast } from 'sonner'

export function ContactPage() {
  const { lang } = useLang()
  const p = msg(lang).pages.contact
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await postContact({
        name,
        email,
        phone: phone.trim() || undefined,
        subject: subject.trim() || undefined,
        message,
      })
      toast.success(p.success)
      setMessage('')
      setSubject('')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : p.sendFailed)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container-fluid raya-container py-4 py-md-5">
      <div className="mx-auto" style={{ maxWidth: '36rem' }}>
        <h1 className="h3 fw-bold text-dark mb-2">{p.title}</h1>
        <p className="text-secondary small mb-4">{p.hint}</p>
        <form onSubmit={(e) => void onSubmit(e)} className="card border-0 shadow-sm rounded-3">
          <div className="card-body p-3 p-md-4">
            <div className="mb-3">
              <label className="form-label" htmlFor="cf-name">
                {p.name}
              </label>
              <input
                id="cf-name"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="cf-email">
                {p.email}
              </label>
              <input
                id="cf-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="cf-phone">
                {p.phone}
              </label>
              <input
                id="cf-phone"
                type="tel"
                className="form-control"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
              />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="cf-subject">
                {p.subject}
              </label>
              <input
                id="cf-subject"
                className="form-control"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="cf-msg">
                {p.message}
              </label>
              <textarea
                id="cf-msg"
                className="form-control"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary w-100" disabled={busy}>
              {busy ? '…' : p.submit}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
