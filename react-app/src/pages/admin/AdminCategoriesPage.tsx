import { useCallback, useEffect, useMemo, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFloppyDisk, faInbox, faMagnifyingGlass, faPen, faPlus, faSpinner, faTableList, faTrashCan, faXmark } from '@fortawesome/free-solid-svg-icons'
import { Column } from 'primereact/column'
import { DataTable } from 'primereact/datatable'
import { toast } from 'sonner'
import {
  AdminApiError,
  adminCreateCategory,
  adminDeleteCategory,
  adminListCategories,
  adminUpdateCategory,
} from '../../api/adminApi'
import { AdminConfirmDialog } from '../../admin/AdminConfirmDialog'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../context/LangContext'
import { msg } from '../../i18n/translations'
import type { AdminCategoryRow, AdminCategoryUpsert } from '../../types/adminCategory'

type ModalMode = { type: 'create' } | { type: 'edit'; row: AdminCategoryRow }

type FormFields = {
  slug: string
  titleAr: string
  titleEn: string
  sortOrder: string
  active: boolean
}

function rowToForm(row: AdminCategoryRow): FormFields {
  return {
    slug: row.slug,
    titleAr: row.titleAr,
    titleEn: row.titleEn,
    sortOrder: String(row.sortOrder),
    active: row.active,
  }
}

function emptyForm(): FormFields {
  return {
    slug: '',
    titleAr: '',
    titleEn: '',
    sortOrder: '0',
    active: true,
  }
}

function formToUpsert(f: FormFields): AdminCategoryUpsert | null {
  const sort = Number.parseInt(f.sortOrder, 10)
  if (!Number.isFinite(sort)) return null
  const slug = f.slug.trim()
  const titleAr = f.titleAr.trim()
  const titleEn = f.titleEn.trim()
  if (!slug || !titleAr || !titleEn) return null
  return { slug, titleAr, titleEn, sortOrder: sort, active: f.active }
}

function clip(s: string, max: number): string {
  if (s.length <= max) return s
  return `${s.slice(0, max - 1)}…`
}

export function AdminCategoriesPage() {
  const { lang } = useLang()
  const { token } = useAuth()
  const t = msg(lang).admin

  const [rows, setRows] = useState<AdminCategoryRow[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState<ModalMode | null>(null)
  const [form, setForm] = useState<FormFields>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AdminCategoryRow | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const load = useCallback(async () => {
    if (!token) return
    setLoadError(null)
    try {
      const list = await adminListCategories(lang, token)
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
        const hay = [String(r.id), r.slug, r.titleAr, r.titleEn, String(r.sortOrder), r.active ? '1' : '0']
          .join(' ')
          .toLowerCase()
        return hay.includes(q)
      })
    }
    return [...list].sort((a, b) => a.sortOrder - b.sortOrder)
  }, [rows, query])

  const rowCountBadge =
    rows === null ? null : (
      <span className="badge rounded-pill bg-white text-secondary border small fw-normal px-2 py-1">
        {query.trim() && filteredSorted.length !== rows.length
          ? `${filteredSorted.length} / ${rows.length}`
          : String(rows.length)}
      </span>
    )

  const closeModal = () => {
    if (saving) return
    setModal(null)
  }

  const onSubmit = async () => {
    if (!token || !modal) return
    const payload = formToUpsert(form)
    if (!payload) {
      toast.error(t.categoriesInvalidForm)
      return
    }
    setSaving(true)
    try {
      if (modal.type === 'create') {
        await adminCreateCategory(lang, token, payload)
        toast.success(t.created)
      } else {
        await adminUpdateCategory(lang, token, modal.row.id, payload)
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

  const requestDelete = (row: AdminCategoryRow) => setDeleteTarget(row)

  const cancelDelete = () => {
    if (deleteBusy) return
    setDeleteTarget(null)
  }

  const confirmDelete = async () => {
    if (!token || !deleteTarget) return
    setDeleteBusy(true)
    try {
      await adminDeleteCategory(lang, token, deleteTarget.id)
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
    <div className="admin-categories">
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-3">
        <div>
          <h1 className="h4 text-white fw-semibold mb-1">{t.categoriesTitle}</h1>
          <p className="text-white-50 small mb-0">{t.categoriesHint}</p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-2"
          onClick={() => setModal({ type: 'create' })}
        >
          <FontAwesomeIcon icon={faPlus} className="fa-fw" aria-hidden />
          <span>{t.addCategory}</span>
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
                  {t.categoriesDataTable}
                </div>
              </div>
              {rowCountBadge}
            </div>
            <div className="input-group input-group-sm admin-datatable-search" style={{ width: 'min(100%, 20rem)' }}>
              <span className="input-group-text text-secondary px-2">
                <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden />
              </span>
              <input
                type="search"
                className="form-control"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.categoriesSearchPlaceholder}
                aria-label={t.categoriesSearchPlaceholder}
              />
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
              <p className="small mb-0 px-3 text-center">{query.trim() ? t.noRows : t.noCategories}</p>
            </div>
          ) : (
            <div className="p-2 p-md-3 admin-prime-datatable">
              <DataTable
                value={filteredSorted}
                dataKey="id"
                size="small"
                stripedRows
                showGridlines
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 25, 50]}
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
                currentPageReportTemplate={t.datatablePageReport}
                emptyMessage={query.trim() ? t.noRows : t.noCategories}
                responsiveLayout="stack"
                breakpoint="768px"
              >
                <Column
                  field="id"
                  header={t.colId}
                  style={{ width: '4rem' }}
                  body={(r: AdminCategoryRow) => <span className="font-monospace text-muted small">{r.id}</span>}
                />
                <Column
                  field="slug"
                  header={t.colSlug}
                  body={(r: AdminCategoryRow) => <code className="small">{clip(r.slug, 40)}</code>}
                />
                <Column
                  field="titleAr"
                  header={t.colTitleAr}
                  body={(r: AdminCategoryRow) => <span className="small text-dark">{clip(r.titleAr, 48)}</span>}
                />
                <Column
                  field="titleEn"
                  header={t.colTitleEn}
                  body={(r: AdminCategoryRow) => <span className="small text-dark">{clip(r.titleEn, 48)}</span>}
                />
                <Column
                  field="sortOrder"
                  header={t.colSort}
                  style={{ width: '5rem' }}
                  body={(r: AdminCategoryRow) => (
                    <span className="font-monospace small text-secondary">{r.sortOrder}</span>
                  )}
                />
                <Column
                  field="active"
                  header={t.colActive}
                  style={{ width: '7rem' }}
                  body={(r: AdminCategoryRow) => (
                    <span
                      className={`badge rounded-pill fw-normal${r.active ? ' text-bg-success' : ' bg-light text-secondary border'}`}
                    >
                      {r.active ? t.colActive : t.inactiveLabel}
                    </span>
                  )}
                />
                <Column
                  header={t.actions}
                  style={{ width: '7rem' }}
                  headerClassName="text-end"
                  bodyClassName="text-end"
                  body={(r: AdminCategoryRow) => (
                    <div className="admin-datatable-actions d-inline-flex align-items-center gap-1 justify-content-end rounded-2 border bg-light bg-opacity-50 p-1">
                      <button
                        type="button"
                        className="btn btn-sm btn-light border shadow-sm"
                        onClick={() => setModal({ type: 'edit', row: r })}
                        title={t.editCategory}
                        aria-label={t.editCategory}
                      >
                        <FontAwesomeIcon icon={faPen} className="text-secondary" aria-hidden />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-light border shadow-sm"
                        onClick={() => requestDelete(r)}
                        title={t.deleteCategory}
                        aria-label={t.deleteCategory}
                      >
                        <FontAwesomeIcon icon={faTrashCan} className="text-danger" aria-hidden />
                      </button>
                    </div>
                  )}
                />
              </DataTable>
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
          aria-labelledby="admin-cat-modal-title"
        >
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header admin-modal-header align-items-start justify-content-between gap-3">
                <h2
                  className="modal-title h5 d-flex align-items-center gap-2 mb-0 flex-grow-1 min-w-0 pe-2"
                  id="admin-cat-modal-title"
                >
                  <FontAwesomeIcon
                    icon={modal.type === 'create' ? faPlus : faPen}
                    className="text-secondary opacity-75 flex-shrink-0"
                    aria-hidden
                  />
                  <span className="text-break">{modal.type === 'create' ? t.addCategory : t.editCategory}</span>
                </h2>
                <button
                  type="button"
                  className="btn-close flex-shrink-0 mt-0"
                  onClick={closeModal}
                  aria-label={t.cancel}
                />
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label" htmlFor="ac-slug">
                      {t.formSlug}
                    </label>
                    <input
                      id="ac-slug"
                      className="form-control font-monospace"
                      value={form.slug}
                      onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                      placeholder="electronics"
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <div className="form-text">{t.formSlugHint}</div>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ac-tar">
                      {t.formTitleAr}
                    </label>
                    <input
                      id="ac-tar"
                      className="form-control"
                      value={form.titleAr}
                      onChange={(e) => setForm((f) => ({ ...f, titleAr: e.target.value }))}
                      placeholder={t.formTitleArPlaceholder}
                      autoComplete="off"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ac-ten">
                      {t.formTitleEn}
                    </label>
                    <input
                      id="ac-ten"
                      className="form-control"
                      value={form.titleEn}
                      onChange={(e) => setForm((f) => ({ ...f, titleEn: e.target.value }))}
                      placeholder={t.formTitleEnPlaceholder}
                      autoComplete="off"
                    />
                  </div>
                </div>
                <div className="row g-3 align-items-stretch mt-0">
                  <div className="col-md-5 col-lg-4">
                    <label className="form-label" htmlFor="ac-sort">
                      {t.formSortOrder}
                    </label>
                    <input
                      id="ac-sort"
                      type="number"
                      className="form-control"
                      value={form.sortOrder}
                      onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                    />
                  </div>
                  <div className="col-md-7 col-lg-8">
                    <label className="form-label" htmlFor="ac-active">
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
                          id="ac-active"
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
                  disabled={saving}
                >
                  <FontAwesomeIcon icon={faXmark} aria-hidden />
                  {t.cancel}
                </button>
                <button
                  type="button"
                  className="btn btn-primary d-inline-flex align-items-center gap-2"
                  onClick={() => void onSubmit()}
                  disabled={saving}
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
        message={t.deleteCategoryConfirm}
        cancelLabel={t.cancel}
        confirmLabel={t.deleteCategory}
        confirmBusy={deleteBusy}
        onCancel={cancelDelete}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
