interface ConfirmDeleteModalProps {
  open: boolean
  title?: string
  message: string
  loading?: boolean
  onCancel: () => void
  onConfirm: () => void
}

export default function ConfirmDeleteModal({
  open,
  title = 'Confirmar eliminación',
  message,
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  if (!open) return null

  return (
    <div
      className="modal show d-block"
      tabIndex={-1}
      role="dialog"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        overflowY: 'auto',
        backgroundColor: 'transparent',
      }}
    >
      <div
        className="modal-backdrop fade show"
        onClick={onCancel}
        style={{ zIndex: 2000 }}
      />
      <div
        className="modal-dialog modal-dialog-centered"
        role="document"
        style={{ zIndex: 2005 }}
      >
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">{title}</h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar"
              onClick={onCancel}
              disabled={loading}
            />
          </div>
          <div className="modal-body">
            <p className="mb-0">{message}</p>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={onCancel}
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? 'Eliminando...' : 'Eliminar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
