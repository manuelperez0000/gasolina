import { useEffect } from 'react'

export interface SurtirLitrosPorTipo {
  moto: number
  carro: number
  lancha: number
}

interface BulkSurtirModalProps {
  open: boolean
  loading: boolean
  counts: { moto: number; carro: number; lancha: number }
  litros: SurtirLitrosPorTipo
  onChangeLitros: (tipo: keyof SurtirLitrosPorTipo, value: number) => void
  onCancel: () => void
  onConfirm: () => void
}

export default function BulkSurtirModal({
  open,
  loading,
  counts,
  litros,
  onChangeLitros,
  onCancel,
  onConfirm,
}: BulkSurtirModalProps) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !loading) onCancel()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, loading, onCancel])

  if (!open) return null

  const total =
    counts.moto * (Number(litros.moto) || 0) +
    counts.carro * (Number(litros.carro) || 0) +
    counts.lancha * (Number(litros.lancha) || 0)

  return (
    <div className="modal d-block" tabIndex={-1} role="dialog" aria-modal="true" style={{ backgroundColor: 'rgba(0,0,0,.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Confirmar surtido masivo</h5>
            <button type="button" className="btn-close" onClick={onCancel} disabled={loading} aria-label="Cerrar" />
          </div>
          <div className="modal-body">
            <p>Se surtirán los vehículos seleccionados que todavía no tengan registro hoy:</p>
            {counts.moto > 0 && <div>Motos: <strong>{counts.moto}</strong></div>}
            {counts.carro > 0 && <div>Carros: <strong>{counts.carro}</strong></div>}
            {counts.lancha > 0 && <div>Lanchas: <strong>{counts.lancha}</strong></div>}
            {counts.moto === 0 && counts.carro === 0 && counts.lancha === 0 && (
              <div className="text-muted">No hay vehículos pendientes seleccionados.</div>
            )}

            <div className="mt-3 d-grid gap-2">
              {counts.moto > 0 && (
                <label className="d-flex align-items-center justify-content-between gap-3">
                  Litros por moto
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    style={{ maxWidth: 120 }}
                    value={litros.moto}
                    onChange={(e) => onChangeLitros('moto', Number(e.target.value) || 0)}
                    disabled={loading}
                  />
                </label>
              )}
              {counts.carro > 0 && (
                <label className="d-flex align-items-center justify-content-between gap-3">
                  Litros por carro
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    style={{ maxWidth: 120 }}
                    value={litros.carro}
                    onChange={(e) => onChangeLitros('carro', Number(e.target.value) || 0)}
                    disabled={loading}
                  />
                </label>
              )}
              {counts.lancha > 0 && (
                <label className="d-flex align-items-center justify-content-between gap-3">
                  Litros por lancha
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    style={{ maxWidth: 120 }}
                    value={litros.lancha}
                    onChange={(e) => onChangeLitros('lancha', Number(e.target.value) || 0)}
                    disabled={loading}
                  />
                </label>
              )}
            </div>

            <div className="alert alert-info mt-3 mb-0">
              Total a surtir: <strong>{total} litros</strong>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>Cancelar</button>
            <button
              type="button"
              className="btn btn-success"
              onClick={onConfirm}
              disabled={loading || total === 0 || (counts.moto + counts.carro + counts.lancha === 0)}
            >
              {loading ? 'Registrando...' : 'Confirmar surtido'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
