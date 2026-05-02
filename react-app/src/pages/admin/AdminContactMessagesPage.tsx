import { useCallback, useEffect, useMemo, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEnvelope, faInbox, faMagnifyingGlass, faSpinner } from '@fortawesome/free-solid-svg-icons'
import { Column } from 'primereact/column'
import { DataTable } from 'primereact/datatable'
import { toast } from 'sonner'
import { AdminApiError, adminListContactMessages, adminSetContactMessageRead } from '../../api/adminApi'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../context/LangContext'
import { msg } from '../../i18n/translations'
import type { AdminContactMessageRow } from '../../types/adminContactMessage'

function clip(s: string, max: number): string {
  if (s.length <= max) return s
  return `${s.slice(0, max - 1)}…`
}

export function AdminContactMessagesPage() {
  const { lang } = useLang()
  const { token } = useAuth()
  const t = msg(lang).admin
  const [rows, setRows] = useState<AdminContactMessageRow[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [busyId, setBusyId] = useState<number | null>(null)

  const locale = lang === 'ar' ? 'ar-EG' : 'en-US'

  const load = useCallback(async () => {
    if (!token) return
    setLoadError(null)
    try {
      const list = await adminListContactMessages(lang, token)
      setRows(list)
    } catch (e) {
      setRows(null)
      setLoadError(e instanceof AdminApiError ? e.message : t.loadError)
    }
  }, [lang, token, t.loadError])

  useEffect(() => {
    void load()
  }, [load])

  const filtered = useMemo(() => {
    if (!rows) return []
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((r) => {
      const hay = [r.name, r.email, r.message, r.subject ?? '', r.phone ?? '', String(r.id)].join(' ').toLowerCase()
      return hay.includes(q)
    })
  }, [rows, query])

  const toggleRead = async (r: AdminContactMessageRow) => {
    if (!token) return
    setBusyId(r.id)
    try {
      const next = await adminSetContactMessageRead(lang, token, r.id, !r.read)
      setRows((prev) =>
        prev ? prev.map((x) => (x.id === next.id ? { ...x, read: next.read } : x)) : prev,
      )
      toast.success(t.updated)
    } catch (e) {
      toast.error(e instanceof AdminApiError ? e.message : t.saveFailed)
    } finally {
      setBusyId(null)
    }
  }

  const rowCountBadge =
    rows === null ? null : (
      <span className="badge rounded-pill bg-white text-secondary border small fw-normal px-2 py-1">
        {query.trim() && filtered.length !== rows.length ? `${filtered.length} / ${rows.length}` : String(rows.length)}
      </span>
    )

  return (
    <div>
      <h1 className="h4 text-white fw-semibold mb-1">{t.contactInboxTitle}</h1>
      <p className="text-white-50 small mb-4">{t.contactInboxHint}</p>

      <section className="card border-0 admin-content-card admin-mid-banners-datatable rounded-3 overflow-hidden mb-4">
        <div className="admin-datatable-toolbar border-bottom py-3 px-3">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="d-inline-flex align-items-center justify-content-center rounded-2 bg-primary bg-opacity-10 text-primary p-2">
                <FontAwesomeIcon icon={faEnvelope} aria-hidden />
              </span>
              <div>
                <div className="fw-semibold text-dark small text-uppercase datatable-toolbar-title">
                  {t.contactInboxDataTable}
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
                placeholder={t.contactInboxSearchPlaceholder}
                aria-label={t.contactInboxSearchPlaceholder}
              />
            </div>
          </div>
        </div>
        <div className="card-body p-0">
          {loadError ? (
            <div className="p-3">
              <div className="alert alert-danger mb-0 small">{loadError}</div>
            </div>
          ) : rows === null ? (
            <div className="admin-datatable-loading d-flex flex-column align-items-center justify-content-center py-5 text-secondary">
              <FontAwesomeIcon icon={faSpinner} spin className="fa-2x mb-3 opacity-75" aria-hidden />
              <span className="small">{t.loading}</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="admin-datatable-empty d-flex flex-column align-items-center justify-content-center py-5 text-secondary">
              <FontAwesomeIcon icon={faInbox} className="fa-3x mb-3 opacity-20" aria-hidden />
              <p className="small mb-0 px-3 text-center">{t.noRows}</p>
            </div>
          ) : (
            <div className="p-2 p-md-3 admin-prime-datatable">
              <DataTable
                value={filtered}
                dataKey="id"
                size="small"
                stripedRows
                showGridlines
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 25]}
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
                currentPageReportTemplate={t.datatablePageReport}
                responsiveLayout="stack"
                breakpoint="768px"
              >
                <Column
                  header={t.contactColDate}
                  style={{ width: '10rem' }}
                  body={(r: AdminContactMessageRow) => (
                    <span className="small text-secondary">
                      {new Date(r.createdAt).toLocaleString(locale, {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </span>
                  )}
                />
                <Column field="name" header={t.contactColName} body={(r) => <span className="small">{r.name}</span>} />
                <Column field="email" header={t.contactColEmail} body={(r) => <span className="small">{r.email}</span>} />
                <Column
                  field="subject"
                  header={t.contactColSubject}
                  body={(r: AdminContactMessageRow) => <span className="small text-muted">{r.subject ?? '—'}</span>}
                />
                <Column
                  field="message"
                  header={t.contactColMessage}
                  body={(r: AdminContactMessageRow) => <span className="small">{clip(r.message, 120)}</span>}
                />
                <Column
                  header={t.colActive}
                  style={{ width: '8rem' }}
                  body={(r: AdminContactMessageRow) => (
                    <span
                      className={`badge rounded-pill fw-normal${r.read ? ' text-bg-secondary' : ' text-bg-warning text-dark'}`}
                    >
                      {r.read ? t.contactMarkRead : t.contactMarkUnread}
                    </span>
                  )}
                />
                <Column
                  header={t.actions}
                  style={{ width: '8rem' }}
                  headerClassName="text-end"
                  bodyClassName="text-end"
                  body={(r: AdminContactMessageRow) => (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      disabled={busyId === r.id}
                      onClick={() => void toggleRead(r)}
                    >
                      {r.read ? t.contactMarkUnread : t.contactMarkRead}
                    </button>
                  )}
                />
              </DataTable>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
