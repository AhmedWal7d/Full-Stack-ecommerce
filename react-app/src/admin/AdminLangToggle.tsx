import { useLang } from '../context/LangContext'
import { msg } from '../i18n/translations'

type Props = {
  /** Extra classes on the btn-group wrapper */
  className?: string
}

/** يحدّث `?lang=` في الرابط؛ نفس أسلوب واجهة المتجر لرسائل الـ API. */
export function AdminLangToggle({ className }: Props) {
  const { lang, setLang } = useLang()
  const t = msg(lang).admin

  return (
    <div
      className={`btn-group btn-group-sm admin-lang-toggle ${className ?? ''}`}
      role="group"
      aria-label={t.langSwitchAria}
    >
      <button
        type="button"
        className={`btn btn-outline-light${lang === 'ar' ? ' active' : ''}`}
        onClick={() => setLang('ar')}
      >
        {t.langAr}
      </button>
      <button
        type="button"
        className={`btn btn-outline-light${lang === 'en' ? ' active' : ''}`}
        onClick={() => setLang('en')}
      >
        {t.langEn}
      </button>
    </div>
  )
}
