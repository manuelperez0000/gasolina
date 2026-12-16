import { FaCar, FaMotorcycle, FaPencilAlt, FaShip, FaTimes, FaTrash } from 'react-icons/fa'
import ConfirmDeleteModal from '../components/ConfirmDeleteModal'
import { useSenso } from '../hooks/useSenso'
import type { TipoVehiculo } from '../types'
import { TIPOS_VEHICULO } from '../utils/sensoUtils'

const TIPO_ICON = {
  carro: FaCar,
  moto: FaMotorcycle,
  lancha: FaShip,
} as const

export default function Senso() {
  const {
    vehiculos,
    totalVehiculos,
    loading,
    placa,
    setPlaca,
    tipoVehiculo,
    setTipoVehiculo,
    comunidad,
    setComunidad,
    search,
    setSearch,
    editingId,
    deleteTarget,
    handleSubmit,
    startEdit,
    cancelEdit,
    requestDelete,
    cancelDelete,
    confirmDelete,
  } = useSenso()

  return (
    <div className="container p-1" style={{ maxWidth: 650 }}>
      <div className="card shadow mb-3">
        <div className="card-body p-3">
          <h4 className="card-title mb-3">
            {editingId ? 'Editar Vehículo' : 'Nuevo Vehículo en Senso'}
          </h4>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Placa</label>
              <input
                type="text"
                className="form-control text-uppercase"
                placeholder="Ej. ABC123"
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

            <div className="mb-3">
              <label className="form-label">Comunidad</label>
              <input
                type="text"
                className="form-control"
                value={comunidad}
                onChange={(e) => setComunidad(e.target.value)}
                placeholder="La Horqueta"
                disabled={loading}
              />
            </div>

            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary flex-fill"
                disabled={loading}
              >
                {loading
                  ? 'Guardando...'
                  : editingId
                    ? 'Guardar cambios'
                    : 'Registrar vehículo'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={cancelEdit}
                  disabled={loading}
                >
                  <FaTimes /> Cancelar
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="card shadow">
        <div className="card-body p-3">
          <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between mb-3">
            <h5 className="card-title mb-0">
              Vehículos inscritos ({vehiculos.length}
              {search ? ` de ${totalVehiculos}` : ''})
            </h5>
            <input
              type="text"
              className="form-control form-control-sm"
              style={{ maxWidth: 240 }}
              placeholder="Buscar placa, tipo o comunidad"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {vehiculos.length === 0 ? (
            <p className="text-muted mb-0">No hay vehículos registrados.</p>
          ) : (
            <div className="list-group">
              {vehiculos.map((v) => {
                const TipoIcon = TIPO_ICON[v.tipoVehiculo] ?? FaCar
                return (
                  <div
                    key={v.id}
                    className="list-group-item d-flex justify-content-between align-items-center gap-2"
                  >
                    <div>
                      <span className="fw-bold text-uppercase d-block">{v.placa}</span>
                      <small className="text-muted d-flex align-items-center gap-2">
                        <TipoIcon />
                        <span className="text-capitalize">{v.tipoVehiculo}</span>
                        <span>• {v.comunidad}</span>
                      </small>
                    </div>
                    <div className="btn-group">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => startEdit(v)}
                        disabled={loading}
                        aria-label={`Editar ${v.placa}`}
                      >
                        <FaPencilAlt />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => requestDelete(v)}
                        disabled={loading}
                        aria-label={`Eliminar ${v.placa}`}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Eliminar vehículo"
        message={`¿Seguro que deseas eliminar el vehículo con placa ${deleteTarget?.placa ?? ''}?`}
        loading={loading}
        onCancel={cancelDelete}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
