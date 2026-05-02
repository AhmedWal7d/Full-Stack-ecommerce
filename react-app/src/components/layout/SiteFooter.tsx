import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faApple,
  faFacebookF,
  faGooglePlay,
  faInstagram,
  faLinkedinIn,
  faWhatsapp,
} from '@fortawesome/free-brands-svg-icons'
import { faEnvelope, faRotateRight } from '@fortawesome/free-solid-svg-icons'
import type { Lang } from '../../types/home'
import type { WebFooterResponse } from '../../types/footer'
import { fetchFooter } from '../../api/fetchFooter'
import { pathWithLang } from '../../routing/langLink'
import { msg } from '../../i18n/translations'

type Props = {
  lang: Lang
}

export function SiteFooter({ lang }: Props) {
  const a11y = msg(lang).a11y
  const [payload, setPayload] = useState<WebFooterResponse | null>(null)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const data = await fetchFooter(lang)
        if (!cancelled) setPayload(data)
      } catch {
        if (!cancelled) setPayload(null)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [lang])

  const f = payload

  return (
    <footer className="raya-footer text-white mt-auto">
      <div className="container-fluid raya-container py-4 py-lg-5">
        {f ? (
          <div className="row g-4 g-lg-5 align-items-start">
            {f.columns.map((col) => (
              <div key={col.title} className="col-12 col-sm-6 col-xl">
                <h3 className="raya-footer-heading h6 fw-bold mb-3">{col.title}</h3>
                <ul className="list-unstyled mb-0 small">
                  {col.links.map((link) => (
                    <li key={link.href + link.label}>
                      <Link
                        to={pathWithLang(link.href, lang)}
                        className="raya-footer-link d-inline-block py-1"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="col-12 col-sm-6 col-xl">
              <h3 className="raya-footer-heading h6 fw-bold mb-2">{f.newsletterTitle}</h3>
              <p className="text-white-50 small mb-3">{f.newsletterHint}</p>
              <form
                className="raya-footer-newsletter d-flex align-items-center gap-2"
                onSubmit={(e) => e.preventDefault()}
              >
                <button
                  type="submit"
                  className="btn btn-link text-white p-0 border-0"
                  aria-label={a11y.subscribe}
                >
                  <FontAwesomeIcon icon={faRotateRight} size="lg" />
                </button>
                <div className="flex-grow-1 position-relative">
                  <span className="position-absolute top-50 translate-middle-y text-white-50 small" style={{ insetInlineEnd: '0.25rem' }}>
                    <FontAwesomeIcon icon={faEnvelope} />
                  </span>
                  <input
                    type="email"
                    className="form-control bg-transparent border-0 border-bottom border-white border-opacity-50 rounded-0 text-white shadow-none pe-4"
                    placeholder={f.emailPlaceholder}
                    aria-label={f.emailPlaceholder}
                  />
                </div>
              </form>
            </div>
          </div>
        ) : (
          <p className="small text-white-50 text-center mb-0">
            {a11y.loadingFooter}
          </p>
        )}

        {f ? (
          <>
            <hr className="border-white border-opacity-20 my-4 my-lg-5" />

            <div className="row align-items-center g-4 gy-4 text-center text-xl-start">
              <div className="col-12 col-xl-4 order-xl-0">
                <div className="d-flex flex-wrap justify-content-center justify-content-xl-start gap-2">
                  <button
                    type="button"
                    className="btn btn-light rounded-3 px-3 py-2 d-inline-flex align-items-center gap-2 text-dark"
                  >
                    <FontAwesomeIcon icon={faApple} size="lg" />
                    <span className="small text-start lh-sm">
                      App Store
                      <br />
                      <span className="fw-semibold">Download</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-light rounded-3 px-3 py-2 d-inline-flex align-items-center gap-2 text-dark"
                  >
                    <FontAwesomeIcon icon={faGooglePlay} size="lg" />
                    <span className="small text-start lh-sm">
                      Google Play
                      <br />
                      <span className="fw-semibold">Download</span>
                    </span>
                  </button>
                </div>
              </div>

              <div className="col-12 col-xl-4 order-xl-2">
                <div className="d-flex flex-wrap justify-content-center justify-content-xl-end gap-2">
                  {['VISA', 'Mastercard', 'ValU', 'Meeza', 'Fawry'].map((name) => (
                    <span
                      key={name}
                      className="badge rounded bg-white bg-opacity-10 px-2 py-2 fw-semibold border border-white border-opacity-25"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="col-12 col-xl-4 order-xl-1">
                <div className="d-flex justify-content-center gap-2">
                  <a
                    href="https://instagram.com"
                    className="btn btn-outline-light btn-sm rounded-circle"
                    aria-label="Instagram"
                  >
                    <FontAwesomeIcon icon={faInstagram} />
                  </a>
                  <a
                    href="https://facebook.com"
                    className="btn btn-outline-light btn-sm rounded-circle"
                    aria-label="Facebook"
                  >
                    <FontAwesomeIcon icon={faFacebookF} />
                  </a>
                  <a
                    href="https://linkedin.com"
                    className="btn btn-outline-light btn-sm rounded-circle"
                    aria-label="LinkedIn"
                  >
                    <FontAwesomeIcon icon={faLinkedinIn} />
                  </a>
                  <a
                    href="https://wa.me"
                    className="btn btn-outline-light btn-sm rounded-circle"
                    aria-label="WhatsApp"
                  >
                    <FontAwesomeIcon icon={faWhatsapp} />
                  </a>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>

      <div className="raya-footer-bar text-center py-3 small">
        {f?.copyrightLine ?? '\u00a9 Raya Shop'}
      </div>
    </footer>
  )
}
