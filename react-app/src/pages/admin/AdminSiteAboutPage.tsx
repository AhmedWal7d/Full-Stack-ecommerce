import { useCallback, useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFloppyDisk, faSpinner } from '@fortawesome/free-solid-svg-icons'
import { toast } from 'sonner'
import { AdminApiError, adminGetSiteAbout, adminUpdateSiteAbout } from '../../api/adminApi'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../context/LangContext'
import { msg } from '../../i18n/translations'
import type { AdminSiteAboutRow, AdminSiteAboutUpsert } from '../../types/adminSiteAbout'

type Form = {
  sectionTitleAr: string
  sectionTitleEn: string
  bodyAr: string
  bodyEn: string
}

function rowToForm(r: AdminSiteAboutRow): Form {
  return {
    sectionTitleAr: r.sectionTitleAr,
    sectionTitleEn: r.sectionTitleEn,
    bodyAr: r.bodyAr,
    bodyEn: r.bodyEn,
  }
}

function toUpsert(f: Form): AdminSiteAboutUpsert | null {
  const sectionTitleAr = f.sectionTitleAr.trim()
  const sectionTitleEn = f.sectionTitleEn.trim()
  const bodyAr = f.bodyAr.trim()
  const bodyEn = f.bodyEn.trim()
  if (!sectionTitleAr || !sectionTitleEn || !bodyAr || !bodyEn) return null
  return { sectionTitleAr, sectionTitleEn, bodyAr, bodyEn }
}

export function AdminSiteAboutPage() {
  const { lang } = useLang()
  const { token } = useAuth()
  const t = msg(lang).admin
  const [form, setForm] = useState<Form | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    if (!token) return
    setLoadError(null)
    try {
      const row = await adminGetSiteAbout(lang, token)
      setForm(rowToForm(row))
    } catch (e) {
      setForm(null)
      setLoadError(e instanceof AdminApiError ? e.message : t.loadError)
    }
  }, [lang, token, t.loadError])

  useEffect(() => {
    void load()
  }, [load])

  const onSave = async () => {
    if (!token || !form) return
    const payload = toUpsert(form)
    if (!payload) {
      toast.error(t.saveFailed)
      return
    }
    setSaving(true)
    try {
      const row = await adminUpdateSiteAbout(lang, token, payload)
      setForm(rowToForm(row))
      toast.success(t.updated)
    } catch (e) {
      toast.error(e instanceof AdminApiError ? e.message : t.saveFailed)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <h1 className="h4 text-white fw-semibold mb-1">{t.siteAboutTitle}</h1>
      <p className="text-white-50 small mb-4">{t.siteAboutHint}</p>

      {loadError ? (
        <div className="alert alert-danger">{loadError}</div>
      ) : form === null ? (
        <div className="text-white-50 d-flex align-items-center gap-2">
          <FontAwesomeIcon icon={faSpinner} spin />
          {t.loading}
        </div>
      ) : (
        <section className="card border-0 shadow-sm admin-content-card rounded-3">
          <div className="card-body p-3 p-md-4">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="sa-tar">
                  {t.formAboutSectionTitleAr}
                </label>
                <input
                  id="sa-tar"
                  className="form-control"
                  value={form.sectionTitleAr}
                  onChange={(e) => setForm((f) => (f ? { ...f, sectionTitleAr: e.target.value } : f))}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="sa-ten">
                  {t.formAboutSectionTitleEn}
                </label>
                <input
                  id="sa-ten"
                  className="form-control"
                  value={form.sectionTitleEn}
                  onChange={(e) => setForm((f) => (f ? { ...f, sectionTitleEn: e.target.value } : f))}
                />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="sa-bar">
                  {t.formAboutBodyAr}
                </label>
                <textarea
                  id="sa-bar"
                  className="form-control font-monospace"
                  rows={8}
                  value={form.bodyAr}
                  onChange={(e) => setForm((f) => (f ? { ...f, bodyAr: e.target.value } : f))}
                />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="sa-ben">
                  {t.formAboutBodyEn}
                </label>
                <textarea
                  id="sa-ben"
                  className="form-control font-monospace"
                  rows={8}
                  value={form.bodyEn}
                  onChange={(e) => setForm((f) => (f ? { ...f, bodyEn: e.target.value } : f))}
                />
              </div>
            </div>
            <div className="mt-4">
              <button
                type="button"
                className="btn btn-primary d-inline-flex align-items-center gap-2"
                disabled={saving}
                onClick={() => void onSave()}
              >
                <FontAwesomeIcon icon={faFloppyDisk} />
                {saving ? t.loading : t.save}
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
