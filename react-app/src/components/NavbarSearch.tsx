import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons'
import { fetchWebSearch, WEB_SEARCH_MIN_CHARS } from '../api/fetchCatalog'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useLang } from '../context/LangContext'
import { msg } from '../i18n/translations'
import { pathWithLang } from '../routing/langLink'
import { localized } from '../utils/localized'
import type { HomeProduct } from '../types/home'

const SUGGEST_LIMIT = 8
const DEBOUNCE_MS = 280

type Props = {
  /** شريط البحث في الهيدر (عرض كامل على الجوال) */
  variant: 'desktop' | 'mobile'
}

export function NavbarSearch({ variant }: Props) {
  const { lang } = useLang()
  const navigate = useNavigate()
  const nav = msg(lang).nav
  const ps = msg(lang).pages.search
  const listId = useId()
  const [query, setQuery] = useState('')
  const debounced = useDebouncedValue(query, DEBOUNCE_MS)
  const [results, setResults] = useState<HomeProduct[]>([])
  const [loading, setLoading] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [panelBox, setPanelBox] = useState<{ top: number; left: number; width: number } | null>(null)

  const waitingDebounce =
    query.trim().length >= WEB_SEARCH_MIN_CHARS && query.trim() !== debounced.trim()

  useEffect(() => {
    if (debounced.trim().length < WEB_SEARCH_MIN_CHARS) {
      setResults([])
      setLoading(false)
      setFetchError(null)
      return
    }
    const loadErr = msg(lang).pages.search.loadError
    const ac = new AbortController()
    setLoading(true)
    setFetchError(null)
    void fetchWebSearch(lang, debounced, SUGGEST_LIMIT, ac.signal)
      .then((list) => {
        if (!ac.signal.aborted) {
          setResults(list)
          setFetchError(null)
        }
      })
      .catch(() => {
        if (!ac.signal.aborted) {
          setResults([])
          setFetchError(loadErr)
        }
      })
      .finally(() => {
        if (!ac.signal.aborted) setLoading(false)
      })
    return () => ac.abort()
  }, [debounced, lang])

  const goFullSearch = useCallback(() => {
    const t = query.trim()
    if (t.length < WEB_SEARCH_MIN_CHARS) return
    setOpen(false)
    navigate(pathWithLang(`/search?q=${encodeURIComponent(t)}`, lang))
  }, [query, navigate, lang])

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node
      if (wrapRef.current?.contains(t)) return
      if (panelRef.current?.contains(t)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  const showPanel = open && query.trim().length >= WEB_SEARCH_MIN_CHARS

  const syncPanelPosition = useCallback(() => {
    if (!wrapRef.current) return
    const r = wrapRef.current.getBoundingClientRect()
    setPanelBox({ top: r.bottom + 6, left: r.left, width: Math.max(220, r.width) })
  }, [])

  useLayoutEffect(() => {
    if (!showPanel) {
      setPanelBox(null)
      return
    }
    syncPanelPosition()
    window.addEventListener('scroll', syncPanelPosition, true)
    window.addEventListener('resize', syncPanelPosition)
    return () => {
      window.removeEventListener('scroll', syncPanelPosition, true)
      window.removeEventListener('resize', syncPanelPosition)
    }
  }, [showPanel, syncPanelPosition, query, debounced, loading, results])

  const isMobile = variant === 'mobile'

  return (
    <div
      ref={wrapRef}
      className={[
        'position-relative',
        isMobile ? 'w-100' : 'flex-grow-1 mx-2 mx-md-3 d-none d-md-block',
      ]
        .filter(Boolean)
        .join(' ')}
      style={isMobile ? undefined : { maxWidth: '720px', minWidth: 0 }}
    >
      <input
        id={`raya-search-${variant}`}
        type="search"
        role="combobox"
        aria-expanded={showPanel}
        aria-controls={showPanel ? listId : undefined}
        aria-autocomplete="list"
        aria-label={nav.searchAria}
        className={[
          'form-control rounded-pill raya-search-input py-2 ps-3 pe-5',
          isMobile ? 'w-100' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        placeholder={nav.searchPlaceholder}
        style={{ backgroundColor: '#fff', color: '#1a1a1a' }}
        autoComplete="off"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            goFullSearch()
          }
          if (e.key === 'Escape') setOpen(false)
        }}
      />
      <button
        type="button"
        className="btn position-absolute top-50 translate-middle-y border-0 d-flex align-items-center justify-content-center p-0 rounded-circle"
        aria-label={nav.searchAria}
        style={{
          width: isMobile ? '2.2rem' : '2.35rem',
          height: isMobile ? '2.2rem' : '2.35rem',
          insetInlineEnd: isMobile ? '0.35rem' : '0.4rem',
          backgroundColor: 'var(--raya-yellow)',
          color: '#111',
        }}
        onClick={() => goFullSearch()}
      >
        <FontAwesomeIcon icon={faMagnifyingGlass} className={isMobile ? 'fa-sm' : undefined} />
      </button>

      {showPanel && panelBox
        ? createPortal(
            <div
              ref={panelRef}
              id={listId}
              className="raya-nav-search-panel shadow border rounded-3 text-start"
              role="listbox"
              aria-label={ps.suggestionsLabel}
              style={{
                position: 'fixed',
                top: panelBox.top,
                left: panelBox.left,
                width: panelBox.width,
                zIndex: 10060,
              }}
            >
              {waitingDebounce || loading ? (
                <div className="px-3 py-3 small text-secondary">{ps.loading}</div>
              ) : fetchError ? (
                <div className="px-3 py-3 small text-danger">{fetchError}</div>
              ) : results.length === 0 ? (
                <div className="px-3 py-3 small text-secondary">{ps.noResults}</div>
              ) : (
                <>
                  <ul className="list-unstyled mb-0 py-1">
                    {results.map((p) => {
                      const label = localized(p.titleAr, p.titleEn, lang)
                      return (
                        <li key={p.id} role="option">
                          <Link
                            to={pathWithLang(p.productHref, lang)}
                            className="raya-nav-search-item d-flex align-items-center gap-2 px-3 py-2 text-decoration-none"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => setOpen(false)}
                          >
                            <img
                              src={p.imageUrl}
                              alt=""
                              className="rounded border bg-white flex-shrink-0 object-fit-contain"
                              width={40}
                              height={40}
                            />
                            <span className="text-dark small fw-semibold text-truncate">{label}</span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                  <div className="border-top px-2 py-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-primary w-100 fw-semibold"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => goFullSearch()}
                    >
                      {ps.viewAll}
                    </button>
                  </div>
                </>
              )}
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
