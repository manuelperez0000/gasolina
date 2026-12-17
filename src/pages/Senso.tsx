import { FaCar, FaFileUpload, FaMotorcycle, FaPencilAlt, FaPlus, FaShip, FaTint, FaTrash } from 'react-icons/fa'
import { RiFileExcel2Fill } from 'react-icons/ri'
import AddSensoModal from '../components/AddSensoModal'
import BulkSurtirModal from '../components/BulkSurtirModal'
import ConfirmDeleteModal from '../components/ConfirmDeleteModal'
import EditSensoModal from '../components/EditSensoModal'
import ImportSensoModal from '../components/ImportSensoModal'
import { useSenso } from '../hooks/useSenso'
import { exportarSensoExcel } from '../utils/sensoUtils'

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
    statusFilter,
    setStatusFilter,
    statusCounts,
    placasRegistradas,
    placasSurtidas,
    litrosPorPlaca,
    editingVehiculo,
    deleteTarget,
    handleSubmit,
    startEdit,
    cancelEdit,
    saveEdit,
    requestDelete,
    cancelDelete,
    confirmDelete,
    importModalOpen,
    openImportModal,
    closeImportModal,
    addModalOpen,
    openAddModal,
    closeAddModal,
    importarExcel,
    selectedIds,
    allSelected,
    bulkDeleteOpen,
    toggleSelect,
    toggleSelectAll,
    requestBulkDelete,
    cancelBulkDelete,
    confirmBulkDelete,
    bulkSurtirOpen,
    bulkSurtirCounts,
    surtirLitros,
    requestBulkSurtir,
    cancelBulkSurtir,
    confirmBulkSurtir,
    setSurtirLitrosPorTipo,
  } = useSenso()

  return (
    <div className="container p-1" style={{ maxWidth: 650 }}>
      <div className="card shadow mb-3">
        <div className="card-body p-3">
          <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between">
            <input
              type="text"
              className="form-control form-control-sm flex-grow-1"
              style={{ minWidth: 200 }}
              placeholder="Buscar placa, tipo o comunidad"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="d-flex gap-2 align-items-center">
              <button
                type="button"
                className="btn btn-primary btn-sm d-flex align-items-center gap-1"
                onClick={openAddModal}
                disabled={loading}
              >
                <FaPlus /> Agregar vehículo
              </button>
              <button
                type="button"
                className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
                onClick={openImportModal}
                disabled={loading}
                title="Importar senso desde Excel"
              >
                <FaFileUpload /> Importar
              </button>
              <button
                type="button"
                className="btn btn-success btn-sm d-flex align-items-center gap-1"
                onClick={() => exportarSensoExcel(vehiculos)}
                disabled={vehiculos.length === 0}
                title="Exportar senso a Excel"
              >
                <RiFileExcel2Fill /> Exportar
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="senso-status-tabs d-flex align-items-end justify-content-end" role="tablist" aria-label="Filtrar vehículos por estado">
        {([
          ['todos', 'Todos'],
          ['registrados', 'Registrados'],
          ['surtidos', 'Ya surtidos'],
          ['no-surtidos', 'No surtidos'],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={statusFilter === value}
            className={`senso-status-tab ${statusFilter === value ? 'active' : ''}`}
            onClick={() => setStatusFilter(value)}
          >
            {label} ({statusCounts[value]})
          </button>
        ))}
      </div>

      <div className="card shadow senso-vehicles-card">
        <div className="card-body p-3">
          <h5 className="card-title mb-3">
            Vehículos inscritos ({vehiculos.length}
            {search ? ` de ${totalVehiculos}` : ''})
          </h5>

          {vehiculos.length === 0 ? (
            <p className="text-muted mb-0">No hay vehículos registrados.</p>
          ) : (
            <>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2 pb-2 border-bottom">
                <div className="form-check mb-0">
                  <input
                    id="senso-select-all"
                    type="checkbox"
                    className="form-check-input"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    disabled={loading}
                  />
                  <label className="form-check-label small" htmlFor="senso-select-all">
                    {allSelected ? 'Deseleccionar todos' : 'Seleccionar todos'}
                  </label>
                </div>
                {selectedIds.length > 0 && (
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-success btn-sm d-flex align-items-center gap-1"
                      onClick={requestBulkSurtir}
                      disabled={loading}
                    >
                      <FaTint /> Surtir ({selectedIds.length})
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm d-flex align-items-center gap-1"
                      onClick={requestBulkDelete}
                      disabled={loading}
                    >
                      <FaTrash /> Eliminar ({selectedIds.length})
                    </button>
                  </div>
                )}
              </div>
              <div className="list-group">
                {vehiculos.map((v) => {
                  const TipoIcon = TIPO_ICON[v.tipoVehiculo] ?? FaCar
                  const isSelected = Boolean(v.id && selectedIds.includes(v.id))
                  const placaNormalizada = v.placa.trim().toUpperCase()
                  const isSurtido = placasSurtidas.has(placaNormalizada)
                  const isRegistrado = placasRegistradas.has(placaNormalizada) && !isSurtido
                  const litrosHoy = litrosPorPlaca[v.placa.trim().toUpperCase()] ?? 0
                  return (
                    <div
                      key={v.id}
                      className={`list-group-item d-flex justify-content-between align-items-center gap-2 ${
                        isSurtido ? 'bg-success-subtle' : ''
                      } ${isRegistrado ? 'bg-warning-subtle' : ''}`}
                    >
                      <div className="d-flex align-items-center gap-3">
                        <input
                          type="checkbox"
                          className="form-check-input mt-0"
                          checked={isSelected}
                          onChange={() => v.id && toggleSelect(v.id)}
                          disabled={loading}
                          aria-label={`Seleccionar ${v.placa}`}
                        />
                        <div>
                          <span className="fw-bold text-uppercase d-block">{v.placa}</span>
                          <small className="text-muted d-flex align-items-center gap-2">
                            <TipoIcon />
                            <span className="text-capitalize">{v.tipoVehiculo}</span>
                            <span>• {v.comunidad}</span>
                            <span>• {litrosHoy} L hoy</span>
                          </small>
                        </div>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        {isSurtido ? (
                          <span className="badge text-bg-success">Ya surtido</span>
                        ) : isRegistrado ? (
                          <span className="badge text-bg-warning">Registrado</span>
                        ) : (
                          <span className="badge text-bg-secondary">No surtido</span>
                        )}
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
                    </div>
                  )
                })}
              </div>
            </>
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

      <ConfirmDeleteModal
        open={bulkDeleteOpen}
        title="Eliminar vehículos seleccionados"
        message={`¿Seguro que deseas eliminar ${selectedIds.length} vehículo(s) del senso?`}
        loading={loading}
        onCancel={cancelBulkDelete}
        onConfirm={confirmBulkDelete}
      />

      <BulkSurtirModal
        open={bulkSurtirOpen}
        loading={loading}
        counts={bulkSurtirCounts}
        litros={surtirLitros}
        onChangeLitros={setSurtirLitrosPorTipo}
        onCancel={cancelBulkSurtir}
        onConfirm={confirmBulkSurtir}
      />

      <AddSensoModal
        open={addModalOpen}
        loading={loading}
        placa={placa}
        tipoVehiculo={tipoVehiculo}
        comunidad={comunidad}
        onChangePlaca={setPlaca}
        onChangeTipoVehiculo={setTipoVehiculo}
        onChangeComunidad={setComunidad}
        onClose={closeAddModal}
        onSubmit={handleSubmit}
      />

      <EditSensoModal
        open={Boolean(editingVehiculo)}
        vehiculo={editingVehiculo}
        loading={loading}
        onClose={cancelEdit}
        onSave={saveEdit}
      />

      <ImportSensoModal
        open={importModalOpen}
        loading={loading}
        onClose={closeImportModal}
        onImport={importarExcel}
      />
    </div>
  )
}
