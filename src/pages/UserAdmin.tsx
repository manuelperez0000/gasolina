import { useUserAdmin } from '../hooks/useUserAdmin'
import { FaTrash, FaPencilAlt, FaPlus } from 'react-icons/fa'
import UserModal from '../components/UserModal'

export default function UserAdmin() {
  const {
    usuarios,
    loading,
    nombre,
    correo,
    tipo,
    password,
    editingId,
    modalOpen,
    openAddModal,
    setNombre,
    setCorreo,
    setTipo,
    setPassword,
    handleSubmit,
    startEdit,
    cancelEdit,
    eliminarUsuario,
  } = useUserAdmin()

  return (
    <div className="container p-1" style={{ maxWidth: 600 }}>
      <div className="card shadow">
        <div className="card-body p-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="card-title mb-0">Usuarios registrados ({usuarios.length})</h5>
            <button
              type="button"
              className="btn btn-primary btn-sm d-flex align-items-center gap-1"
              onClick={openAddModal}
              disabled={loading}
            >
              <FaPlus /> Agregar usuario
            </button>
          </div>
          {usuarios.length === 0 ? (
            <p className="text-muted mb-0">No hay usuarios registrados.</p>
          ) : (
            <div className="list-group">
              {usuarios.map((u) => (
                <div
                  key={u.id}
                  className="list-group-item d-flex justify-content-between align-items-center"
                >
                  <div>
                    <span className="fw-bold d-block">{u.username}</span>
                    <small className="text-muted">
                      {u.email} •{' '}
                      <span className={`badge ${u.rol === 'admin' ? 'bg-danger' : 'bg-primary'}`}>
                        {u.rol}
                      </span>
                    </small>
                  </div>
                  <div className="btn-group">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => startEdit(u)}
                      disabled={loading}
                    >
                      <FaPencilAlt />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => {
                        if (window.confirm(`¿Eliminar usuario "${u.username}"?`)) {
                          eliminarUsuario(u)
                        }
                      }}
                      disabled={loading}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <UserModal
        open={modalOpen}
        loading={loading}
        editingId={editingId}
        nombre={nombre}
        correo={correo}
        tipo={tipo}
        password={password}
        onChangeNombre={setNombre}
        onChangeCorreo={setCorreo}
        onChangeTipo={setTipo}
        onChangePassword={setPassword}
        onClose={cancelEdit}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
