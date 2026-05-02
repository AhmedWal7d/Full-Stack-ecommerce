import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowDownWideShort,
  faArrowUpWideShort,
  faFloppyDisk,
  faImage,
  faInbox,
  faMagnifyingGlass,
  faPen,
  faPlus,
  faSpinner,
  faTableList,
  faTrashCan,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { toast } from 'sonner'
import {
  AdminApiError,
  adminCreateMainSlide,
  adminDeleteMainSlide,
  adminListMainSlides,
  adminUpdateMainSlide,
  adminUploadImage,
} from '../../api/adminApi'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../context/LangContext'
import { msg } from '../../i18n/translations'
import type { AdminMainSlideRow, AdminMainSlideUpsert } from '../../types/adminMainSlide'
import { resolvePublicHref } from '../../utils/publicUrl'
import { AdminConfirmDialog } from '../../admin/AdminConfirmDialog'

type ModalMode = { type: 'create' } | { type: 'edit'; row: AdminMainSlideRow }

type FormFields = {
  imageUrl: string
  titleAr: string
  titleEn: string
  subtitleAr: string
  subtitleEn: string
  ctaLabelAr: string
  ctaLabelEn: string
  ctaHref: string
  sortOrder: string
  active: boolean
}

function rowToForm(row: AdminMainSlideRow): FormFields {
  return {
    imageUrl: row.imageUrl,
    titleAr: row.titleAr,
    titleEn: row.titleEn,
    subtitleAr: row.subtitleAr ?? '',
    subtitleEn: row.subtitleEn ?? '',
    ctaLabelAr: row.ctaLabelAr ?? '',
    ctaLabelEn: row.ctaLabelEn ?? '',
    ctaHref: row.ctaHref ?? '',
    sortOrder: String(row.sortOrder),
    active: row.active,
  }
}

function emptyForm(): FormFields {
  return {
    imageUrl: '',
    titleAr: '',
    titleEn: '',
    subtitleAr: '',
    subtitleEn: '',
    ctaLabelAr: '',
    ctaLabelEn: '',
    ctaHref: '',
    sortOrder: '0',
    active: true,
  }
}

function trimOrNull(s: string): string | null {
  const t = s.trim()
  return t === '' ? null : t
}

function formToUpsert(f: FormFields): AdminMainSlideUpsert | null {
  const sort = Number.parseInt(f.sortOrder, 10)
  if (!Number.isFinite(sort)) return null
  const imageUrl = f.imageUrl.trim()
  const titleAr = f.titleAr.trim()
  const titleEn = f.titleEn.trim()
  if (!imageUrl || !titleAr || !titleEn) return null
  return {
    imageUrl,
    titleAr,
    titleEn,
    subtitleAr: trimOrNull(f.subtitleAr),
    subtitleEn: trimOrNull(f.subtitleEn),
    ctaLabelAr: trimOrNull(f.ctaLabelAr),
    ctaLabelEn: trimOrNull(f.ctaLabelEn),
    ctaHref: trimOrNull(f.ctaHref),
    sortOrder: sort,
    active: f.active,
  }
}

function clip(s: string, max: number): string {
  if (s.length <= max) return s
  return `${s.slice(0, max - 1)}…`
}

export function AdminMainSlidesPage() {
  const { lang } = useLang()
  const { token } = useAuth()
  const t = msg(lang).admin

  const [rows, setRows] = useState<AdminMainSlideRow[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [modal, setModal] = useState<ModalMode | null>(null)
  const [form, setForm] = useState<FormFields>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminMainSlideRow | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const load = useCallback(async () => {
    if (!token) return
    setLoadError(null)
    try {
      const list = await adminListMainSlides(lang, token)
      setRows(list)
    } catch (e) {
      setRows(null)
      setLoadError(e instanceof AdminApiError ? e.message : t.loadError)
    }
  }, [lang, token, t.loadError])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (!modal) return
    setForm(modal.type === 'create' ? emptyForm() : rowToForm(modal.row))
  }, [modal])

  const filteredSorted = useMemo(() => {
    if (!rows) return []
    const q = query.trim().toLowerCase()
    let list = rows
    if (q) {
      list = rows.filter((r) => {
        const hay = [
          String(r.id),
          r.imageUrl,
          r.titleAr,
          r.titleEn,
          r.subtitleAr ?? '',
          r.subtitleEn ?? '',
          r.ctaLabelAr ?? '',
          r.ctaLabelEn ?? '',
          r.ctaHref ?? '',
          String(r.sortOrder),
          r.active ? '1' : '0',
        ]
          .join(' ')
          .toLowerCase()
        return hay.includes(q)
      })
    }
    const next = [...list]
    next.sort((a, b) => {
      const d = a.sortOrder - b.sortOrder
      return sortDir === 'asc' ? d : -d
    })
    return next
  }, [rows, query, sortDir])

  const rowCountBadge =
    rows === null ? null : (
      <span className="badge rounded-pill bg-white text-secondary border small fw-normal px-2 py-1">
        {query.trim() && filteredSorted.length !== rows.length
          ? `${filteredSorted.length} / ${rows.length}`
          : String(rows.length)}
      </span>
    )

  const closeModal = () => {
    if (saving || uploadingImage) return
    setModal(null)
  }

  const clearFormImage = () => setForm((f) => ({ ...f, imageUrl: '' }))

  const onImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !token) return
    setUploadingImage(true)
    try {
      const url = await adminUploadImage(lang, token, file)
      setForm((f) => ({ ...f, imageUrl: url }))
    } catch (err) {
      toast.error(err instanceof AdminApiError ? err.message : t.loadError)
    } finally {
      setUploadingImage(false)
    }
  }

  const onSubmit = async () => {
    if (!token || !modal) return
    const payload = formToUpsert(form)
    if (!payload) {
      toast.error(t.mainSlidesInvalidForm)
      return
    }
    setSaving(true)
    try {
      if (modal.type === 'create') {
        await adminCreateMainSlide(lang, token, payload)
        toast.success(t.created)
      } else {
        await adminUpdateMainSlide(lang, token, modal.row.id, payload)
        toast.success(t.updated)
      }
      setModal(null)
      await load()
    } catch (e) {
      toast.error(e instanceof AdminApiError ? e.message : t.saveFailed)
    } finally {
      setSaving(false)
    }
  }

  const requestDelete = (row: AdminMainSlideRow) => setDeleteTarget(row)

  const cancelDelete = () => {
    if (deleteBusy) return
    setDeleteTarget(null)
  }

  const confirmDelete = async () => {
    if (!token || !deleteTarget) return
    setDeleteBusy(true)
    try {
      await adminDeleteMainSlide(lang, token, deleteTarget.id)
      toast.success(t.deleted)
      setDeleteTarget(null)
      await load()
    } catch (e) {
      toast.error(e instanceof AdminApiError ? e.message : t.loadError)
    } finally {
      setDeleteBusy(false)
    }
  }

  return (
    <div className="admin-main-slides">
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-3">
        <div>
          <h1 className="h4 text-white fw-semibold mb-1">{t.mainSlidesTitle}</h1>
          <p className="text-white-50 small mb-0">{t.mainSlidesHint}</p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-2"
          onClick={() => setModal({ type: 'create' })}
        >
          <FontAwesomeIcon icon={faPlus} className="fa-fw" aria-hidden />
          <span>{t.addMainSlide}</span>
        </button>
      </div>

      <section className="card border-0 admin-content-card admin-mid-banners-datatable rounded-3 overflow-hidden mb-4">
        <div className="admin-datatable-toolbar border-bottom py-3 px-3">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="d-inline-flex align-items-center justify-content-center rounded-2 bg-primary bg-opacity-10 text-primary p-2">
                <FontAwesomeIcon icon={faTableList} aria-hidden />
              </span>
              <div>
                <div className="fw-semibold text-dark small text-uppercase datatable-toolbar-title">
                  {t.mainSlidesDataTable}
                </div>
              </div>
              {rowCountBadge}
            </div>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <div className="input-group input-group-sm admin-datatable-search" style={{ width: 'min(100%, 20rem)' }}>
                <span className="input-group-text text-secondary px-2">
                  <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden />
                </span>
                <input
                  type="search"
                  className="form-control"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.mainSlidesSearchPlaceholder}
                  aria-label={t.mainSlidesSearchPlaceholder}
                />
              </div>
              <div className="btn-group btn-group-sm admin-datatable-sort shadow-sm rounded-2 overflow-hidden border">
                <button
                  type="button"
                  className={`btn btn-outline-secondary border-0${sortDir === 'asc' ? ' active' : ''}`}
                  onClick={() => setSortDir('asc')}
                  title={t.sortAsc}
                  aria-label={t.sortAsc}
                >
                  <FontAwesomeIcon icon={faArrowDownWideShort} aria-hidden />
                </button>
                <button
                  type="button"
                  className={`btn btn-outline-secondary border-0${sortDir === 'desc' ? ' active' : ''}`}
                  onClick={() => setSortDir('desc')}
                  title={t.sortDesc}
                  aria-label={t.sortDesc}
                >
                  <FontAwesomeIcon icon={faArrowUpWideShort} aria-hidden />
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="card-body p-0">
          {loadError ? (
            <div className="p-3 p-md-4">
              <div className="alert alert-danger border-0 shadow-sm mb-0 rounded-3 small" role="alert">
                {loadError}
              </div>
            </div>
          ) : rows === null ? (
            <div className="admin-datatable-loading d-flex flex-column align-items-center justify-content-center py-5 text-secondary">
              <FontAwesomeIcon icon={faSpinner} spin className="fa-2x mb-3 opacity-75" aria-hidden />
              <span className="small">{t.loading}</span>
            </div>
          ) : filteredSorted.length === 0 ? (
            <div className="admin-datatable-empty d-flex flex-column align-items-center justify-content-center py-5 text-secondary">
              <FontAwesomeIcon icon={faInbox} className="fa-3x mb-3 opacity-20" aria-hidden />
              <p className="small mb-0 px-3 text-center">{t.noRows}</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm table-hover mb-0 align-middle admin-datatable-table">
                <thead>
                  <tr>
                    <th scope="col" className="ps-3" style={{ width: '3.25rem' }}>
                      {t.colId}
                    </th>
                    <th scope="col" style={{ width: '7.5rem' }}>
                      {t.colImage}
                    </th>
                    <th scope="col">{t.colTitleAr}</th>
                    <th scope="col">{t.colTitleEn}</th>
                    <th scope="col" className="d-none d-xl-table-cell" style={{ maxWidth: '8rem' }}>
                      {t.formCtaHref}
                    </th>
                    <th scope="col" style={{ width: '4.5rem' }}>
                      {t.colSort}
                    </th>
                    <th scope="col" style={{ width: '6.5rem' }}>
                      {t.colActive}
                    </th>
                    <th scope="col" className="text-end pe-3 text-secondary fw-semibold" style={{ width: '5.5rem' }}>
                      {t.actions}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSorted.map((r) => (
                    <tr key={r.id}>
                      <td className="ps-3 font-monospace text-muted small">{r.id}</td>
                      <td>
                        <div className="admin-datatable-thumb">
                          <img src={resolvePublicHref(r.imageUrl)} alt="" loading="lazy" />
                        </div>
                      </td>
                      <td className="small text-dark">{clip(r.titleAr, 42)}</td>
                      <td className="small text-dark">{clip(r.titleEn, 42)}</td>
                      <td className="small d-none d-xl-table-cell">
                        {r.ctaHref ? (
                          <code
                            className="text-muted text-truncate d-inline-block align-bottom w-100"
                            style={{ maxWidth: '8rem' }}
                            title={r.ctaHref}
                          >
                            {r.ctaHref}
                          </code>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td>
                        <span className="font-monospace small text-secondary">{r.sortOrder}</span>
                      </td>
                      <td>
                        <span
                          className={`badge rounded-pill fw-normal${r.active ? ' text-bg-success' : ' bg-light text-secondary border'}`}
                        >
                          {r.active ? t.colActive : t.inactiveLabel}
                        </span>
                      </td>
                      <td className="text-end text-nowrap pe-3">
                        <div className="admin-datatable-actions d-inline-flex align-items-center gap-1 justify-content-end rounded-2 border bg-light bg-opacity-50 p-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-light border shadow-sm"
                            onClick={() => setModal({ type: 'edit', row: r })}
                            title={t.editMainSlide}
                            aria-label={t.editMainSlide}
                          >
                            <FontAwesomeIcon icon={faPen} className="text-secondary" aria-hidden />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-light border shadow-sm"
                            onClick={() => requestDelete(r)}
                            title={t.deleteMainSlide}
                            aria-label={t.deleteMainSlide}
                          >
                            <FontAwesomeIcon icon={faTrashCan} className="text-danger" aria-hidden />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {modal ? (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="main-slide-modal-title"
        >
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header admin-modal-header align-items-start justify-content-between gap-3">
                <h2
                  className="modal-title h5 d-flex align-items-center gap-2 mb-0 flex-grow-1 min-w-0 pe-2"
                  id="main-slide-modal-title"
                >
                  <FontAwesomeIcon
                    icon={modal.type === 'create' ? faPlus : faPen}
                    className="text-secondary opacity-75 flex-shrink-0"
                    aria-hidden
                  />
                  <span className="text-break">
                    {modal.type === 'create' ? t.addMainSlide : t.editMainSlide}
                  </span>
                </h2>
                <button
                  type="button"
                  className="btn-close flex-shrink-0 mt-0"
                  onClick={closeModal}
                  aria-label={t.cancel}
                />
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <span className="form-label d-block" id="ms-image-label">
                    {t.formHeroImage}
                  </span>
                  <input
                    ref={fileInputRef}
                    id="ms-image-file"
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
                    className="d-none"
                    aria-labelledby="ms-image-label"
                    onChange={(e) => void onImageFileChange(e)}
                  />
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2"
                      disabled={uploadingImage || saving}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <FontAwesomeIcon icon={faImage} className="fa-fw" aria-hidden />
                      {form.imageUrl ? t.formChangeImage : t.formPickImage}
                    </button>
                    {form.imageUrl ? (
                      <button
                        type="button"
                        className="btn btn-link btn-sm text-secondary py-0"
                        disabled={uploadingImage || saving}
                        onClick={clearFormImage}
                      >
                        {t.formRemoveImage}
                      </button>
                    ) : null}
                    {uploadingImage ? (
                      <span className="text-secondary small">{t.uploadingImage}</span>
                    ) : null}
                  </div>
                  {form.imageUrl ? (
                    <div
                      className="mt-2 border rounded-2 overflow-hidden bg-light"
                      style={{ maxWidth: 480 }}
                    >
                      <img
                        src={resolvePublicHref(form.imageUrl)}
                        alt=""
                        className="d-block w-100"
                        style={{ maxHeight: 200, objectFit: 'contain' }}
                      />
                    </div>
                  ) : null}
                </div>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ms-tar">
                      {t.formTitleAr}
                    </label>
                    <input
                      id="ms-tar"
                      className="form-control"
                      value={form.titleAr}
                      onChange={(e) => setForm((f) => ({ ...f, titleAr: e.target.value }))}
                      placeholder={t.formTitleArPlaceholder}
                      autoComplete="off"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ms-ten">
                      {t.formTitleEn}
                    </label>
                    <input
                      id="ms-ten"
                      className="form-control"
                      value={form.titleEn}
                      onChange={(e) => setForm((f) => ({ ...f, titleEn: e.target.value }))}
                      placeholder={t.formTitleEnPlaceholder}
                      autoComplete="off"
                    />
                  </div>
                </div>
                <div className="row g-3 mt-0">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ms-sar">
                      {t.formSubtitleAr}
                    </label>
                    <input
                      id="ms-sar"
                      className="form-control"
                      value={form.subtitleAr}
                      onChange={(e) => setForm((f) => ({ ...f, subtitleAr: e.target.value }))}
                      autoComplete="off"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ms-sen">
                      {t.formSubtitleEn}
                    </label>
                    <input
                      id="ms-sen"
                      className="form-control"
                      value={form.subtitleEn}
                      onChange={(e) => setForm((f) => ({ ...f, subtitleEn: e.target.value }))}
                      autoComplete="off"
                    />
                  </div>
                </div>
                <div className="row g-3 mt-0">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ms-ctaar">
                      {t.formCtaLabelAr}
                    </label>
                    <input
                      id="ms-ctaar"
                      className="form-control"
                      value={form.ctaLabelAr}
                      onChange={(e) => setForm((f) => ({ ...f, ctaLabelAr: e.target.value }))}
                      autoComplete="off"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ms-ctaen">
                      {t.formCtaLabelEn}
                    </label>
                    <input
                      id="ms-ctaen"
                      className="form-control"
                      value={form.ctaLabelEn}
                      onChange={(e) => setForm((f) => ({ ...f, ctaLabelEn: e.target.value }))}
                      autoComplete="off"
                    />
                  </div>
                </div>
                <div className="mb-3 mt-3">
                  <label className="form-label" htmlFor="ms-cta-href">
                    {t.formCtaHref}
                  </label>
                  <input
                    id="ms-cta-href"
                    className="form-control"
                    value={form.ctaHref}
                    onChange={(e) => setForm((f) => ({ ...f, ctaHref: e.target.value }))}
                    autoComplete="off"
                  />
                </div>
                <div className="row g-3 align-items-stretch">
                  <div className="col-md-5 col-lg-4">
                    <label className="form-label" htmlFor="ms-sort">
                      {t.formSortOrder}
                    </label>
                    <input
                      id="ms-sort"
                      type="number"
                      className="form-control"
                      value={form.sortOrder}
                      onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-7 col-lg-8">
                    <label className="form-label" htmlFor="ms-active">
                      {t.formActive}
                    </label>
                    <div className="admin-mid-banner-active-panel rounded-3 border px-3 py-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
                      <span
                        className={`badge rounded-pill fw-normal${form.active ? ' text-bg-success' : ' bg-white text-secondary border'}`}
                        aria-hidden
                      >
                        {form.active ? t.colActive : t.inactiveLabel}
                      </span>
                      <div className="form-check form-switch admin-mid-banner-active-switch m-0 d-flex align-items-center">
                        <input
                          id="ms-active"
                          type="checkbox"
                          role="switch"
                          className="form-check-input flex-shrink-0"
                          checked={form.active}
                          onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
                          aria-label={t.formActive}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary d-inline-flex align-items-center gap-2"
                  onClick={closeModal}
                  disabled={saving || uploadingImage}
                >
                  <FontAwesomeIcon icon={faXmark} aria-hidden />
                  {t.cancel}
                </button>
                <button
                  type="button"
                  className="btn btn-primary d-inline-flex align-items-center gap-2"
                  onClick={() => void onSubmit()}
                  disabled={saving || uploadingImage}
                >
                  {saving ? (
                    t.loading
                  ) : (
                    <>
                      <FontAwesomeIcon icon={faFloppyDisk} aria-hidden />
                      {t.save}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
      {modal ? <div className="modal-backdrop fade show" aria-hidden="true" /> : null}

      <AdminConfirmDialog
        open={deleteTarget !== null}
        title={t.confirmDeleteTitle}
        message={t.deleteMainSlideConfirm}
        cancelLabel={t.cancel}
        confirmLabel={t.deleteMainSlide}
        confirmBusy={deleteBusy}
        onCancel={cancelDelete}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
