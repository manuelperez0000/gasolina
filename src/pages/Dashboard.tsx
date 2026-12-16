
import { FaTrash, FaMotorcycle, FaCar, FaShip } from 'react-icons/fa'
import { useDashboard } from '../hooks/useDashboard.ts'
import { HiPencilSquare } from 'react-icons/hi2'
import { RiFileExcel2Fill } from "react-icons/ri";
import { useMemo, useState } from 'react'
import { PiGasCanFill } from 'react-icons/pi'
import { exportarExcel, parseFecha } from '../utils/utils.ts'
import { useUserStore } from '../stores/useUserStore'


const Dashboard = () => {
  const user = useUserStore((state) => state.user)
  const {
    registros,
    loading,
    placa,
    setPlaca,
    handleSubmit,
    setEditingPlaca,
    editingId,
    editingPlaca,
    handleSaveEdit,
    handleCancelEdit,
    handleStartEdit,
    handleDelete,
    tipoVehiculo,
    setTipoVehiculo,
    litros,
    setLitros,
    fecha,
    setFecha,
    comunidad,
    setComunidad,
    apoyo,
    setApoyo,
  } = useDashboard()

  const [filtroPlaca, setFiltroPlaca] = useState('')

  const registrosFiltrados = useMemo(() => {
    const filtro = filtroPlaca.trim().toUpperCase()

    if (!filtro) return registros

    return registros.filter((registro) => registro.placa.toUpperCase().includes(filtro))
  }, [registros, filtroPlaca])

  const totalLitros = useMemo(
    () => registrosFiltrados.reduce((sum, r) => sum + (r.litros ?? 0), 0),
    [registrosFiltrados],
  )

  return (
    <div>
      <div className="container p-1" style={{ maxWidth: 600, width: '100%' }}>
        <div className="card shadow mb-1">
          <div className="card-body p-3">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">

                <div className="d-flex align-items-center justify-content-between mb-1 w-100">
                  <h5 className="card-title">Registrar Surtido</h5>
                  <div className="btn-group" role="group" aria-label="Tipo de vehiculo">

                    <button
                      type="button"
                      className={`btn ${tipoVehiculo === 'carro' ? 'btn-primary' : 'btn-outline-primary'}`}
                      onClick={() => setTipoVehiculo('carro')}
                    >
                      <FaCar />
                    </button>
                    <button
                      type="button"
                      className={`btn ${tipoVehiculo === 'moto' ? 'btn-primary' : 'btn-outline-primary'}`}
                      onClick={() => setTipoVehiculo('moto')}
                    >
                      <FaMotorcycle />
                    </button>
                    <button
                      type="button"
                      className={`btn ${tipoVehiculo === 'lancha' ? 'btn-primary' : 'btn-outline-primary'}`}
                      onClick={() => setTipoVehiculo('lancha')}
                    >
                      <FaShip />
                    </button>
                  </div>
                </div>

                <div className="d-flex gap-2 w-100">
                  <div className="w-100 gap-2 d-flex justify-content-between align-items-center">
                    <div className="input-group w-100">
                      <span className="input-group-text"> <PiGasCanFill /> </span>
                      <input type="text" className="form-control" value={litros} onChange={(e) => { const v = e.target.value; if (v === '' || /^\d+$/.test(v)) setLitros(v) }} inputMode="numeric" />
                    </div>

                    <input type="date" className="form-control" value={fecha} onChange={(e) => setFecha(e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="mb-3 d-flex flex-column flex-md-row gap-2">
                <div className="flex-fill">
                  <label className="form-label small text-muted mb-1">Comunidad</label>
                  <input className="form-control" value={comunidad} onChange={(e) => setComunidad(e.target.value)} />
                </div>
                <div className="flex-fill">
                  <label className="form-label small text-muted mb-1">Apoyo</label>
                  <input className="form-control" value={apoyo} onChange={(e) => setApoyo(e.target.value)} />
                </div>
              </div>

              <div className="d-flex flex-column flex-sm-row gap-2">
                <input
                  type="text"
                  className="form-control form-control-lg text-uppercase flex-fill"
                  placeholder="Ingrese la placa"
                  value={placa}
                  onChange={(e) => setPlaca(e.target.value.toUpperCase())}
                  required
                  disabled={loading}
                  autoFocus
                />
                <button
                  type="submit"
                  className="btn btn-success btn-lg w-100 w-sm-auto"
                  disabled={loading}
                >
                  {loading ? 'Registrando...' : 'Registrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
        {user?.rol === 'admin' && (
        <div className="card shadow">
          <div className="card-body p-3">
            <div className="d-flex flex-row flex-wrap gap-2 align-items-center justify-content-between mb-3">
              <div className="d-flex flex-row align-items-center gap-2 flex-wrap flex-grow-1">
                <h5 className="card-title mb-0">{registrosFiltrados.length} registros · {totalLitros} L</h5>
                <div className="input-group input-group-sm" style={{ minWidth: 220, flex: '1 1 220px' }}>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Buscar"
                    value={filtroPlaca}
                    onChange={(e) => setFiltroPlaca(e.target.value.toUpperCase())}
                  />
                </div>
              </div>
              <button
                type="button"
                className="btn btn-success btn-sm d-flex align-items-center justify-content-center"
                style={{ width: 38, height: 38, padding: 0 }}
                onClick={() => exportarExcel(registrosFiltrados, 'Registros de Hoy', `surtidos-${new Date().toISOString().slice(0, 10)}.xlsx`)}
              >
                <RiFileExcel2Fill />
              </button>
            </div>
            {registrosFiltrados.length === 0 ? (
              <p className="text-muted mb-0">
                No hay registros por ahora.
              </p>
            ) : (
              <div className="list-group">
                {registrosFiltrados.map((r) => {
                  const fechaObj = parseFecha(r.fecha)
                  const fechaStr = fechaObj ? fechaObj.toLocaleString() : ''

                  const TipoIcon = r.tipoVehiculo === 'carro' ? FaCar : r.tipoVehiculo === 'lancha' ? FaShip : FaMotorcycle

                  return (
                    <div
                      key={r.id}
                      className="list-group-item d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3"
                    >
                      {editingId === r.id ? (
                        <div className="d-flex flex-grow-1 gap-2 align-items-center">
                          <input
                            type="text"
                            className="form-control form-control-sm text-uppercase"
                            value={editingPlaca}
                            onChange={(e) => setEditingPlaca(e.target.value.toUpperCase())}
                            disabled={loading}
                          />
                          <button
                            type="button"
                            className="btn btn-sm btn-success"
                            onClick={() => handleSaveEdit(r.id!)}
                            disabled={loading}
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={handleCancelEdit}
                            disabled={loading}
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <>
                          <div>
                            <span className="fw-bold text-uppercase d-block">{r.placa}</span>
                            <small className="text-muted d-flex flex-wrap gap-2 align-items-center">
                              <TipoIcon />
                              <span>{r.litros ?? 0} L</span>
                              <span>• {r.apoyo ?? 'general'}</span>
                              <span>• {r.comunidad ?? 'La Horqueta'}</span>
                              <span className="ms-2">{fechaStr}</span>
                            </small>
                          </div>
                          <div className="btn-group">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleStartEdit(r)}
                              disabled={loading}
                            >
                              <HiPencilSquare />
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDelete(r.id)}
                              disabled={loading}
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard