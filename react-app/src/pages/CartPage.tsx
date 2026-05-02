import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { CartApiError } from '../api/cartApi'
import { apiCreatePaymentIntent } from '../api/checkoutApi'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useLang } from '../context/LangContext'
import { msg } from '../i18n/translations'
import { pathWithLang } from '../routing/langLink'
import { localized } from '../utils/localized'

function QtyInput({
  productId,
  quantity,
  busy,
  onCommit,
}: {
  productId: number
  quantity: number
  busy: boolean
  onCommit: (q: number) => void
}) {
  const [text, setText] = useState(String(quantity))

  useEffect(() => {
    setText(String(quantity))
  }, [productId, quantity])

  const commit = () => {
    const v = parseInt(text.replace(/\D/g, ''), 10)
    if (Number.isNaN(v) || v < 1) {
      setText(String(quantity))
      return
    }
    if (v !== quantity) onCommit(v)
    else setText(String(v))
  }

  return (
    <input
      type="number"
      min={1}
      className="form-control form-control-sm"
      style={{ width: '4.25rem' }}
      disabled={busy}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => commit()}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          ;(e.target as HTMLInputElement).blur()
        }
      }}
    />
  )
}

export function CartPage() {
  const { lang } = useLang()
  const tc = msg(lang).cart
  const { token } = useAuth()
  const { cart, loading, updateQuantity, removeItem } = useCart()
  const [busyId, setBusyId] = useState<number | null>(null)
  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const locale = msg(lang).common.numberLocale

  const setQty = async (productId: number, nextQty: number) => {
    const q = Math.floor(nextQty)
    if (q < 1) return
    setBusyId(productId)
    try {
      await updateQuantity(productId, q)
    } catch (e) {
      const m = e instanceof CartApiError ? e.message : tc.error
      toast.error(m)
    } finally {
      setBusyId(null)
    }
  }

  const onCheckout = async () => {
    if (!token) return
    setCheckoutBusy(true)
    try {
      const res = await apiCreatePaymentIntent(lang, token)
      window.location.assign(res.hostedCheckoutUrl)
    } catch (e) {
      const m = e instanceof CartApiError ? e.message : tc.payError
      toast.error(m)
      setCheckoutBusy(false)
    }
  }

  const onRemove = async (productId: number) => {
    setBusyId(productId)
    try {
      await removeItem(productId)
      toast.success(tc.removed)
    } catch (e) {
      const m = e instanceof CartApiError ? e.message : tc.error
      toast.error(m)
    } finally {
      setBusyId(null)
    }
  }

  if (loading && cart.lines.length === 0) {
    return (
      <div className="container-fluid raya-container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">{tc.loading}</span>
        </div>
      </div>
    )
  }

  if (cart.lines.length === 0) {
    return (
      <div className="container-fluid raya-container py-5">
        <h1 className="h4 fw-bold text-dark mb-3">{tc.title}</h1>
        <p className="text-secondary mb-4">{tc.empty}</p>
        <p className="small text-muted mb-4">{tc.emptyHint}</p>
        <Link to={pathWithLang('/', lang)} className="btn btn-primary">
          {tc.browse}
        </Link>
      </div>
    )
  }

  return (
    <div className="container-fluid raya-container py-4 py-md-5">
      <h1 className="h4 fw-bold text-dark mb-4">{tc.title}</h1>

      <div className="row g-4">
        <div className="col-lg-8">
          <ul className="list-unstyled d-flex flex-column gap-3">
            {cart.lines.map((line) => {
              const title = localized(line.titleAr, line.titleEn, lang)
              const currency = localized(line.currencyAr, line.currencyEn, lang)
              const busy = busyId === line.productId
              return (
                <li key={line.lineId} className="card border-0 shadow-sm">
                  <div className="card-body p-3 p-md-4">
                    <div className="row g-3 align-items-center">
                      <div className="col-4 col-sm-3 col-md-2">
                        <img
                          src={line.imageUrl}
                          alt=""
                          className="img-fluid rounded border bg-white object-fit-contain p-1"
                          style={{ maxHeight: '96px' }}
                        />
                      </div>
                      <div className="col-8 col-sm-9 col-md-10">
                        <div className="d-flex flex-wrap justify-content-between gap-2">
                          <div>
                            <p className="fw-semibold text-dark mb-1">{title}</p>
                            <p className="small text-secondary mb-0">
                              {line.unitPrice.toLocaleString(locale)} {currency} × {line.quantity}
                            </p>
                          </div>
                          <div className="text-end">
                            <p className="fw-bold text-primary mb-0">
                              {line.lineTotal.toLocaleString(locale)} {currency}
                            </p>
                          </div>
                        </div>

                        <div className="d-flex flex-wrap align-items-center gap-2 mt-3">
                          <span className="small text-secondary">{tc.qtyLabel}</span>
                          {/* dir=ltr حتى في الصفحة RTL: اليسار = نقص، اليمين = زيادة */}
                          <div
                            dir="ltr"
                            className="d-inline-flex align-items-center gap-1 flex-wrap"
                          >
                            <div className="btn-group btn-group-sm" role="group">
                              <button
                                type="button"
                                className="btn btn-outline-secondary"
                                disabled={busy || line.quantity <= 1}
                                onClick={() => void setQty(line.productId, line.quantity - 1)}
                              >
                                −
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline-secondary"
                                disabled={busy}
                                onClick={() => void setQty(line.productId, line.quantity + 1)}
                              >
                                +
                              </button>
                            </div>
                            <QtyInput
                              productId={line.productId}
                              quantity={line.quantity}
                              busy={busy}
                              onCommit={(q) => void setQty(line.productId, q)}
                            />
                          </div>
                          <button
                            type="button"
                            className="btn btn-link btn-sm text-danger ms-auto"
                            disabled={busy}
                            onClick={() => void onRemove(line.productId)}
                          >
                            {tc.remove}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm sticky-lg-top" style={{ top: '5.5rem' }}>
            <div className="card-body p-4">
              <h2 className="h6 text-secondary mb-3">{tc.summary}</h2>
              <div className="d-flex justify-content-between align-items-baseline mb-2">
                <span className="text-secondary">{tc.total}</span>
                <span className="h5 fw-bold text-dark mb-0">
                  {cart.grandTotal.toLocaleString(locale)}{' '}
                  {cart.lines[0]
                    ? localized(cart.lines[0].currencyAr, cart.lines[0].currencyEn, lang)
                    : ''}
                </span>
              </div>
              <p className="small text-muted mb-3">{tc.checkoutHint}</p>
              <button
                type="button"
                className="btn btn-primary w-100 fw-semibold py-2"
                disabled={checkoutBusy || !token}
                onClick={() => void onCheckout()}
              >
                {checkoutBusy ? tc.payOpening : tc.payWithStripe}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
