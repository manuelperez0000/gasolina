import CajeroModal from '../components/CajeroModal'
import { useCajero } from '../hooks/useCajero'

const Cajero = () => {
  const {
    registros,
    loading,
    selectedRegistro,
    modalOpen,
    modalLitros,
    setModalLitros,
    openModal,
    closeModal,
    handleSaveLitros,
    statusFilter,
    setStatusFilter,
    statusCounts,
  } = useCajero()

  const totalLitros = registros.reduce((sum, r) => sum + (r.litros ?? 0), 0)

  return (
    <div>
      <div className="container p-1">
        <div className="senso-status-tabs d-flex align-items-end justify-content-end" role="tablist" aria-label="Filtrar registros por estado">
          {([
            ['todos', 'Todos'],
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
        <div className="card shadow cajero-card">
          <div className="card-body p-3">
            <div className="mb-3">
              <h5 className="card-title mb-0">{registros.length} registros · {totalLitros} L</h5>
            </div>

            {registros.length === 0 ? (
              <p className="text-muted mb-0">No hay registros por ahora.</p>
            ) : (
              <div className="row g-2">

                {registros.map((registro) => {
                  const litrosValue = registro.litros ?? 0
                  const rowClass = litrosValue > 0 ? 'bg-success text-white' : 'bg-danger text-white'

                  return (
                    <div key={registro.id} className="col-12 col-md-6 col-lg-3">
                      <button
                        key={registro.id}
                        type="button"
                        className={`btn shadow shape d-flex justify-content-between align-items-center w-100 ${rowClass}`}
                        onClick={() => openModal(registro)}
                      >
                        <div>
                          <div className="fw-bold text-uppercase">{registro.placa}</div>
                          <small>{registro.tipoVehiculo ?? 'Tipo desconocido'}</small>
                        </div>
                        <div className="text-end">
                          <span style={{ fontWeight: 600 }}>
                            {litrosValue} L
                          </span>
                        </div>
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <CajeroModal
        registro={selectedRegistro}
        litros={modalLitros}
        open={modalOpen}
        loading={loading}
        onChangeLitros={setModalLitros}
        onClose={closeModal}
        onSave={handleSaveLitros}
      />
    </div>
  )
}

export default Cajero