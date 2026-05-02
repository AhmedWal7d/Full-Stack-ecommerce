import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTrashCan, faXmark } from '@fortawesome/free-solid-svg-icons'

type Props = {
  open: boolean
  title: string
  message: string
  cancelLabel: string
  confirmLabel: string
  confirmBusy?: boolean
  onCancel: () => void
  onConfirm: () => void
}

 export function AdminConfirmDialog({
  open,
  title,
  message,
  cancelLabel,
  confirmLabel,
  confirmBusy = false,
  onCancel,
  onConfirm,
}: Props) {
  if (!open) return null

  return (
    <>
      <div
        className="modal fade show d-block admin-confirm-dialog"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-confirm-title"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow">
            <div className="modal-header admin-modal-header border-bottom-0 pb-0 align-items-start justify-content-between gap-3">
              <h2
                className="modal-title h5 mb-0 text-danger d-flex align-items-center gap-2 flex-grow-1 min-w-0 pe-2"
                id="admin-confirm-title"
              >
                <FontAwesomeIcon icon={faTrashCan} className="opacity-75 flex-shrink-0" aria-hidden />
                <span className="text-break">{title}</span>
              </h2>
              <button
                type="button"
                className="btn-close flex-shrink-0 mt-0"
                onClick={onCancel}
                disabled={confirmBusy}
                aria-label={cancelLabel}
              />
            </div>
            <div className="modal-body pt-2 text-secondary">{message}</div>
            <div className="modal-footer border-top-0 pt-0">
              <button
                type="button"
                className="btn btn-outline-secondary d-inline-flex align-items-center gap-2"
                onClick={onCancel}
                disabled={confirmBusy}
              >
                <FontAwesomeIcon icon={faXmark} aria-hidden />
                {cancelLabel}
              </button>
              <button
                type="button"
                className="btn btn-danger d-inline-flex align-items-center gap-2"
                onClick={onConfirm}
                disabled={confirmBusy}
              >
                {confirmBusy ? (
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden />
                ) : (
                  <FontAwesomeIcon icon={faTrashCan} aria-hidden />
                )}
                {confirmLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show admin-confirm-backdrop" aria-hidden="true" />
    </>
  )
}
