import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCreditCard,
  faShieldHalved,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import type { Lang } from '../../types/home'
import { tTrust } from '../../i18n/homeStatic'

type Props = {
  lang: Lang
}

export function HomeTrustBar({ lang }: Props) {
  const t = tTrust(lang)
  const items = [
    { icon: faTruckFast, title: t.fast },
    { icon: faShieldHalved, title: t.secure },
    { icon: faCreditCard, title: t.installment },
  ] as const

  return (
    <section className="raya-trust-bar border-top border-bottom bg-white mb-4">
      <div className="container-fluid raya-container py-3 py-md-4">
        <div className="row row-cols-1 row-cols-md-3 g-3 g-md-0 text-center text-md-start">
          {items.map((item) => (
            <div
              key={item.title}
              className="col d-flex align-items-center justify-content-center justify-content-md-start gap-3"
            >
              <span className="raya-trust-icon d-inline-flex rounded-circle align-items-center justify-content-center text-white flex-shrink-0">
                <FontAwesomeIcon icon={item.icon} size="lg" />
              </span>
              <span className="fw-semibold text-dark fs-6">{item.title}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
