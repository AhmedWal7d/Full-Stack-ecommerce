import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBox,
  faFloppyDisk,
  faImage,
  faInbox,
  faMagnifyingGlass,
  faPen,
  faPlus,
  faSpinner,
  faTrashCan,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { Column } from 'primereact/column'
import { DataTable } from 'primereact/datatable'
import { toast } from 'sonner'
import {
  AdminApiError,
  adminCreateProduct,
  adminDeleteProduct,
  adminListCategories,
  adminListProducts,
  adminUpdateProduct,
  adminUploadImage,
} from '../../api/adminApi'
import { AdminConfirmDialog } from '../../admin/AdminConfirmDialog'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../context/LangContext'
import { msg } from '../../i18n/translations'
import type { AdminCategoryRow } from '../../types/adminCategory'
import type { AdminProductRow, AdminProductUpsert } from '../../types/adminProduct'
import { localized } from '../../utils/localized'
import { resolvePublicHref } from '../../utils/publicUrl'

type ModalMode = { type: 'create' } | { type: 'edit'; row: AdminProductRow }

type FormFields = {
  sku: string
  categoryId: string
  imageUrl: string
  titleAr: string
  titleEn: string
  currentPrice: string
}

function rowToForm(row: AdminProductRow): FormFields {
  return {
    sku: row.sku,
    categoryId: row.categoryId != null && row.categoryId > 0 ? String(row.categoryId) : '',
    imageUrl: row.imageUrl,
    titleAr: row.titleAr,
    titleEn: row.titleEn,
    currentPrice: String(row.currentPrice),
  }
}

function emptyForm(): FormFields {
  return {
    sku: '',
    categoryId: '',
    imageUrl: '',
    titleAr: '',
    titleEn: '',
    currentPrice: '',
  }
}

function formToUpsert(f: FormFields): AdminProductUpsert | null {
  const sku = f.sku.trim()
  const imageUrl = f.imageUrl.trim()
  const titleAr = f.titleAr.trim()
  const titleEn = f.titleEn.trim()
  const cid = Number.parseInt(f.categoryId, 10)
  const price = Number.parseFloat(f.currentPrice.replace(',', '.'))
  if (!sku || !imageUrl || !titleAr || !titleEn) return null
  if (!Number.isFinite(cid) || cid <= 0) return null
  if (!Number.isFinite(price) || price < 0) return null
  return {
    sku,
    categoryId: cid,
    imageUrl,
    titleAr,
    titleEn,
    currentPrice: price,
  }
}

function clip(s: string, max: number): string {
  if (s.length <= max) return s
  return `${s.slice(0, max - 1)}…`
}

export function AdminProductsPage() {
  const { lang } = useLang()
  const { token } = useAuth()
  const t = msg(lang).admin

  const [rows, setRows] = useState<AdminProductRow[] | null>(null)
  const [categories, setCategories] = useState<AdminCategoryRow[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState<ModalMode | null>(null)
  const [form, setForm] = useState<FormFields>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminProductRow | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const priceFmt = useMemo(
    () =>
      new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }),
    [lang],
  )

  const load = useCallback(async () => {
    if (!token) return
    setLoadError(null)
    try {
      const [plist, clist] = await Promise.all([
        adminListProducts(lang, token),
        adminListCategories(lang, token),
      ])
      setRows(plist)
      setCategories(clist.filter((c) => c.active))
    } catch (e) {
      setRows(null)
      setCategories([])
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
          r.sku,
          r.titleAr,
          r.titleEn,
          String(r.currentPrice),
          r.categoryTitleAr,
          r.categoryTitleEn,
          String(r.categoryId ?? ''),
        ]
          .join(' ')
          .toLowerCase()
        return hay.includes(q)
      })
    }
    return [...list].sort((a, b) => a.id - b.id)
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
    if (saving || uploadingImage) return
    setModal(null)
  }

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
      toast.error(t.productsInvalidForm)
      return
    }
    setSaving(true)
    try {
      if (modal.type === 'create') {
        await adminCreateProduct(lang, token, payload)
        toast.success(t.created)
      } else {
        await adminUpdateProduct(lang, token, modal.row.id, payload)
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

  const requestDelete = (row: AdminProductRow) => setDeleteTarget(row)

  const cancelDelete = () => {
    if (deleteBusy) return
    setDeleteTarget(null)
  }

  const confirmDelete = async () => {
    if (!token || !deleteTarget) return
    setDeleteBusy(true)
    try {
      await adminDeleteProduct(lang, token, deleteTarget.id)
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
    <div className="admin-products">
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-3">
        <div>
          <h1 className="h4 text-white fw-semibold mb-1">{t.productsTitle}</h1>
          <p className="text-white-50 small mb-0">{t.productsHint}</p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-2"
          onClick={() => setModal({ type: 'create' })}
        >
          <FontAwesomeIcon icon={faPlus} className="fa-fw" aria-hidden />
          <span>{t.addProduct}</span>
        </button>
      </div>

      <section className="card border-0 admin-content-card admin-mid-banners-datatable rounded-3 overflow-hidden mb-4">
        <div className="admin-datatable-toolbar border-bottom py-3 px-3">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="d-inline-flex align-items-center justify-content-center rounded-2 bg-primary bg-opacity-10 text-primary p-2">
                <FontAwesomeIcon icon={faBox} aria-hidden />
              </span>
              <div>
                <div className="fw-semibold text-dark small text-uppercase datatable-toolbar-title">
                  {t.productsDataTable}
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
                placeholder={t.productsSearchPlaceholder}
                aria-label={t.productsSearchPlaceholder}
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
              <p className="small mb-0 px-3 text-center">{query.trim() ? t.noRows : t.noProducts}</p>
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
                emptyMessage={query.trim() ? t.noRows : t.noProducts}
                responsiveLayout="stack"
                breakpoint="768px"
              >
                <Column
                  field="id"
                  header={t.colId}
                  style={{ width: '4rem' }}
                  body={(r: AdminProductRow) => <span className="font-monospace text-muted small">{r.id}</span>}
                />
                <Column
                  header={t.colImage}
                  style={{ width: '4.5rem' }}
                  body={(r: AdminProductRow) => (
                    <div className="rounded border overflow-hidden bg-light" style={{ width: 44, height: 44 }}>
                      <img
                        src={resolvePublicHref(r.imageUrl)}
                        alt=""
                        className="w-100 h-100 object-fit-cover"
                        loading="lazy"
                      />
                    </div>
                  )}
                />
                <Column
                  field="sku"
                  header={t.colSku}
                  body={(r: AdminProductRow) => <code className="small">{clip(r.sku, 32)}</code>}
                />
                <Column
                  header={t.colCategory}
                  body={(r: AdminProductRow) => (
                    <span className="small text-dark">
                      {r.categoryId
                        ? clip(localized(r.categoryTitleAr, r.categoryTitleEn, lang), 40)
                        : '—'}
                    </span>
                  )}
                />
                <Column
                  field="titleAr"
                  header={t.colTitleAr}
                  body={(r: AdminProductRow) => <span className="small text-dark">{clip(r.titleAr, 40)}</span>}
                />
                <Column
                  field="titleEn"
                  header={t.colTitleEn}
                  body={(r: AdminProductRow) => <span className="small text-dark">{clip(r.titleEn, 40)}</span>}
                />
                <Column
                  field="currentPrice"
                  header={t.colPrice}
                  style={{ width: '6rem' }}
                  body={(r: AdminProductRow) => (
                    <span className="font-monospace small">{priceFmt.format(r.currentPrice)}</span>
                  )}
                />
                <Column
                  field="active"
                  header={t.colActive}
                  style={{ width: '7rem' }}
                  body={(r: AdminProductRow) => (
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
                  body={(r: AdminProductRow) => (
                    <div className="admin-datatable-actions d-inline-flex align-items-center gap-1 justify-content-end rounded-2 border bg-light bg-opacity-50 p-1">
                      <button
                        type="button"
                        className="btn btn-sm btn-light border shadow-sm"
                        onClick={() => setModal({ type: 'edit', row: r })}
                        title={t.editProduct}
                        aria-label={t.editProduct}
                      >
                        <FontAwesomeIcon icon={faPen} className="text-secondary" aria-hidden />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-light border shadow-sm"
                        onClick={() => requestDelete(r)}
                        title={t.deleteProduct}
                        aria-label={t.deleteProduct}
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
          aria-labelledby="admin-prod-modal-title"
        >
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header admin-modal-header align-items-start justify-content-between gap-3">
                <h2
                  className="modal-title h5 d-flex align-items-center gap-2 mb-0 flex-grow-1 min-w-0 pe-2"
                  id="admin-prod-modal-title"
                >
                  <FontAwesomeIcon
                    icon={modal.type === 'create' ? faPlus : faPen}
                    className="text-secondary opacity-75 flex-shrink-0"
                    aria-hidden
                  />
                  <span className="text-break">{modal.type === 'create' ? t.addProduct : t.editProduct}</span>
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
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ap-sku">
                      {t.formSku}
                    </label>
                    <input
                      id="ap-sku"
                      className="form-control font-monospace"
                      value={form.sku}
                      onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                      placeholder="SKU-001"
                      autoComplete="off"
                      spellCheck={false}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ap-cat">
                      {t.formCategory}
                    </label>
                    <select
                      id="ap-cat"
                      className="form-select"
                      value={form.categoryId}
                      onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                    >
                      <option value="">—</option>
                      {categories.map((c) => (
                        <option key={c.id} value={String(c.id)}>
                          {localized(c.titleAr, c.titleEn, lang)} (#{c.id})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mb-3 mt-2">
                  <span className="form-label d-block" id="ap-img-label">
                    {t.formProductImage}
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
                    className="d-none"
                    aria-labelledby="ap-img-label"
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
                        onClick={() => setForm((f) => ({ ...f, imageUrl: '' }))}
                      >
                        {t.formRemoveImage}
                      </button>
                    ) : null}
                    {uploadingImage ? <span className="text-secondary small">{t.uploadingImage}</span> : null}
                  </div>
                  {form.imageUrl ? (
                    <div className="mt-2">
                      <div className="rounded border overflow-hidden bg-light d-inline-block" style={{ maxWidth: 200 }}>
                        <img src={resolvePublicHref(form.imageUrl)} alt="" className="w-100 h-auto" />
                      </div>
                    </div>
                  ) : null}
                </div>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ap-tar">
                      {t.formTitleAr}
                    </label>
                    <input
                      id="ap-tar"
                      className="form-control"
                      value={form.titleAr}
                      onChange={(e) => setForm((f) => ({ ...f, titleAr: e.target.value }))}
                      placeholder={t.formTitleArPlaceholder}
                      autoComplete="off"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ap-ten">
                      {t.formTitleEn}
                    </label>
                    <input
                      id="ap-ten"
                      className="form-control"
                      value={form.titleEn}
                      onChange={(e) => setForm((f) => ({ ...f, titleEn: e.target.value }))}
                      placeholder={t.formTitleEnPlaceholder}
                      autoComplete="off"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ap-price">
                      {t.formCurrentPrice}
                    </label>
                    <input
                      id="ap-price"
                      type="text"
                      inputMode="decimal"
                      className="form-control font-monospace"
                      value={form.currentPrice}
                      onChange={(e) => setForm((f) => ({ ...f, currentPrice: e.target.value }))}
                      placeholder="100"
                      autoComplete="off"
                    />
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
        message={t.deleteProductConfirm}
        cancelLabel={t.cancel}
        confirmLabel={t.deleteProduct}
        confirmBusy={deleteBusy}
        onCancel={cancelDelete}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
