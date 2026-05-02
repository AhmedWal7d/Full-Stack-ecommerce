import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** يمرّر نافذة المتصفح لأعلى عند كل تنقل (مسار أو استعلام). */
export function ScrollToTop() {
  const { pathname, search } = useLocation()

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname, search])

  return null
}
