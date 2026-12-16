import { useEffect, useState, type FormEvent } from 'react'
import type { RegistroGasolina, TipoVehiculo } from '../types'
import { parseFecha } from '../utils/utils'

export interface EditRegistroPayload {
  placa: string
  tipoVehiculo: TipoVehiculo
  litros: number
  comunidad: string
  apoyo: string
  fecha: string
}

interface EditRegistroModalProps {
  open: boolean
  registro: RegistroGasolina | null
  loading: boolean
  onClose: () => void
  onSave: (id: string, data: EditRegistroPayload) => Promise<void>
}

export default function EditRegistroModal({
  open,
  registro,
  loading,
  onClose,
  onSave,
}: EditRegistroModalProps) {
  const [placa, setPlaca] = useState('')
  const [tipoVehiculo, setTipoVehiculo] = useState<TipoVehiculo>('moto')
  const [litros, setLitros] = useState('')
  const [comunidad, setComunidad] = useState('La Horqueta')
  const [apoyo, setApoyo] = useState('general')
  const [fecha, setFecha] = useState('')

  useEffect(() => {
    if (registro) {
      setPlaca(registro.placa ?? '')
      setTipoVehiculo(registro.tipoVehiculo ?? 'moto')
      setLitros(String(registro.litros ?? 0))
      setComunidad(registro.comunidad ?? 'La Horqueta')
      setApoyo(registro.apoyo ?? 'general')
      const d = parseFecha(registro.fecha)
      setFecha(d ? d.toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10))
    }
  }, [registro])

  if (!open || !registro?.id) return null

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!registro.id || loading) return
    await onSave(registro.id, {
      placa,
      tipoVehiculo,
      litros: Number(litros) || 0,
      comunidad: comunidad.trim() || 'La Horqueta',
      apoyo: apoyo.trim() || 'general',
      fecha,
    })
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
            <h5 className="modal-title">Editar registro - {registro.placa}</h5>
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

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label">Tipo de vehículo</label>
                  <select
                    className="form-select"
                    value={tipoVehiculo}
                    onChange={(e) => setTipoVehiculo(e.target.value as TipoVehiculo)}
                    disabled={loading}
                  >
                    <option value="moto">Moto</option>
                    <option value="carro">Carro</option>
                    <option value="lancha">Lancha</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="form-label">Litros</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    className="form-control"
                    value={litros}
                    onChange={(e) => setLitros(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label">Comunidad</label>
                  <input
                    type="text"
                    className="form-control"
                    value={comunidad}
                    onChange={(e) => setComunidad(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div className="col-6">
                  <label className="form-label">Apoyo</label>
                  <input
                    type="text"
                    className="form-control"
                    value={apoyo}
                    onChange={(e) => setApoyo(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="mb-0">
                <label className="form-label">Fecha</label>
                <input
                  type="date"
                  className="form-control"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  required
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
