import { useCallback, useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowUp, faComments } from '@fortawesome/free-solid-svg-icons'
import type { Lang } from '../../types/home'
import { msg } from '../../i18n/translations'

const SHOW_TOP_AFTER = 120

type Props = {
  lang: Lang
}

export function HomeFloatButtons({ lang }: Props) {
  const t = msg(lang).a11y
  const [showBackToTop, setShowBackToTop] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > SHOW_TOP_AFTER)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <div className="raya-fab-stack" aria-label={t.quickActions}>
      {showBackToTop ? (
        <button
          type="button"
          className="raya-fab raya-fab--top btn btn-light rounded-circle border shadow"
          aria-label={t.backToTop}
          onClick={scrollTop}
        >
          <FontAwesomeIcon icon={faArrowUp} className="text-primary" />
        </button>
      ) : null}

      <button
        type="button"
        className="raya-fab raya-fab--chat btn rounded-circle shadow"
        aria-label={t.chat}
        onClick={() => {
          window.alert(t.chatSoon)
        }}
      >
        <FontAwesomeIcon icon={faComments} size="lg" />
      </button>

 
    </div>
  )
}
