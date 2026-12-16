import { useUserAdmin } from '../hooks/useUserAdmin'
import type { UserRole } from '../types'
import { FaTrash, FaPencilAlt, FaTimes } from 'react-icons/fa'

export default function UserAdmin() {
  const {
    usuarios,
    loading,
    nombre,
    correo,
    tipo,
    password,
    editingId,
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
      <div className="card shadow mb-3">
        <div className="card-body p-3">
          <h4 className="card-title mb-3">
            {editingId ? 'Editar Usuario' : 'Nuevo Usuario'}
          </h4>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Nombre</label>
              <input
                type="text"
                className="form-control"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Correo electrónico</label>
              <input
                type="email"
                className="form-control"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Tipo de usuario</label>
              <select
                className="form-select"
                value={tipo}
                onChange={(e) => setTipo(e.target.value as UserRole)}
              >
                <option value="cajero">Cajero</option>
                <option value="registrador">Registrador</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label">
                {editingId ? 'Nueva contraseña (dejar vacío para mantener)' : 'Contraseña'}
              </label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required={!editingId}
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
                    : 'Crear usuario'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={cancelEdit}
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
          <h5 className="card-title mb-3">Usuarios registrados ({usuarios.length})</h5>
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
    </div>
  )
}
