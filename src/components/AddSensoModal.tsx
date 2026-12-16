import type { FormEvent } from 'react'
import type { TipoVehiculo } from '../types'
import { DEFAULT_COMUNIDAD, TIPOS_VEHICULO } from '../utils/sensoUtils'

interface AddSensoModalProps {
  open: boolean
  loading: boolean
  placa: string
  tipoVehiculo: TipoVehiculo
  comunidad: string
  onChangePlaca: (value: string) => void
  onChangeTipoVehiculo: (value: TipoVehiculo) => void
  onChangeComunidad: (value: string) => void
  onClose: () => void
  onSubmit: (e: FormEvent<HTMLFormElement>) => Promise<void>
}

export default function AddSensoModal({
  open,
  loading,
  placa,
  tipoVehiculo,
  comunidad,
  onChangePlaca,
  onChangeTipoVehiculo,
  onChangeComunidad,
  onClose,
  onSubmit,
}: AddSensoModalProps) {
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
        onClick={() => !loading && onClose()}
        style={{ zIndex: 2000 }}
      />
      <div
        className="modal-dialog modal-dialog-centered"
        role="document"
        style={{ zIndex: 2005 }}
      >
        <div className="modal-content shadow">
          <div className="modal-header">
            <h5 className="modal-title">Nuevo Vehículo en Senso</h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar"
              onClick={onClose}
              disabled={loading}
            />
          </div>

          <form onSubmit={onSubmit}>
            <div className="modal-body">
              <div className="mb-3">
                <label className="form-label">Placa</label>
                <input
                  type="text"
                  className="form-control text-uppercase"
                  placeholder="Ej. ABC123"
                  value={placa}
                  onChange={(e) => onChangePlaca(e.target.value.toUpperCase())}
                  required
                  disabled={loading}
                  autoFocus
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Tipo de vehículo</label>
                <select
                  className="form-select"
                  value={tipoVehiculo}
                  onChange={(e) => onChangeTipoVehiculo(e.target.value as TipoVehiculo)}
                  disabled={loading}
                >
                  {TIPOS_VEHICULO.map((tipo) => (
                    <option key={tipo.value} value={tipo.value}>
                      {tipo.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-0">
                <label className="form-label">Comunidad</label>
                <input
                  type="text"
                  className="form-control"
                  value={comunidad}
                  onChange={(e) => onChangeComunidad(e.target.value)}
                  placeholder={DEFAULT_COMUNIDAD}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onClose}
                disabled={loading}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Guardando...' : 'Registrar vehículo'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
