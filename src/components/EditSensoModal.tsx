import { useEffect, useState, type FormEvent } from 'react'
import type { TipoVehiculo, VehiculoSenso } from '../types'
import { DEFAULT_COMUNIDAD, TIPOS_VEHICULO } from '../utils/sensoUtils'

interface EditSensoModalProps {
  open: boolean
  vehiculo: VehiculoSenso | null
  loading: boolean
  onClose: () => void
  onSave: (
    id: string,
    data: { placa: string; tipoVehiculo: TipoVehiculo; comunidad: string },
  ) => Promise<void>
}

export default function EditSensoModal({
  open,
  vehiculo,
  loading,
  onClose,
  onSave,
}: EditSensoModalProps) {
  const [placa, setPlaca] = useState('')
  const [tipoVehiculo, setTipoVehiculo] = useState<TipoVehiculo>('carro')
  const [comunidad, setComunidad] = useState(DEFAULT_COMUNIDAD)

  useEffect(() => {
    if (vehiculo) {
      setPlaca(vehiculo.placa)
      setTipoVehiculo(vehiculo.tipoVehiculo)
      setComunidad(vehiculo.comunidad || DEFAULT_COMUNIDAD)
    }
  }, [vehiculo])

  if (!open || !vehiculo?.id) return null

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!vehiculo.id || loading) return
    await onSave(vehiculo.id, { placa, tipoVehiculo, comunidad })
  }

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
            <h5 className="modal-title">Editar vehículo - {vehiculo.placa}</h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar"
              onClick={onClose}
              disabled={loading}
            />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="mb-3">
                <label className="form-label">Placa</label>
                <input
                  type="text"
                  className="form-control text-uppercase"
                  value={placa}
                  onChange={(e) => setPlaca(e.target.value.toUpperCase())}
                  required
                  disabled={loading}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Tipo de vehículo</label>
                <select
                  className="form-select"
                  value={tipoVehiculo}
                  onChange={(e) => setTipoVehiculo(e.target.value as TipoVehiculo)}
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
                  onChange={(e) => setComunidad(e.target.value)}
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
                {loading ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
