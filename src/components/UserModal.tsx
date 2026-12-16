import type { FormEvent } from 'react'
import type { UserRole } from '../types'

interface UserModalProps {
  open: boolean
  loading: boolean
  editingId: string | null
  nombre: string
  correo: string
  tipo: UserRole
  password: string
  onChangeNombre: (value: string) => void
  onChangeCorreo: (value: string) => void
  onChangeTipo: (value: UserRole) => void
  onChangePassword: (value: string) => void
  onClose: () => void
  onSubmit: (e: FormEvent<HTMLFormElement>) => Promise<void>
}

export default function UserModal({
  open,
  loading,
  editingId,
  nombre,
  correo,
  tipo,
  password,
  onChangeNombre,
  onChangeCorreo,
  onChangeTipo,
  onChangePassword,
  onClose,
  onSubmit,
}: UserModalProps) {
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
            <h5 className="modal-title">
              {editingId ? 'Editar Usuario' : 'Nuevo Usuario'}
            </h5>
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
                <label className="form-label">Nombre</label>
                <input
                  type="text"
                  className="form-control"
                  value={nombre}
                  onChange={(e) => onChangeNombre(e.target.value)}
                  required
                  disabled={loading}
                  autoFocus
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Correo electrónico</label>
                <input
                  type="email"
                  className="form-control"
                  value={correo}
                  onChange={(e) => onChangeCorreo(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Tipo de usuario</label>
                <select
                  className="form-select"
                  value={tipo}
                  onChange={(e) => onChangeTipo(e.target.value as UserRole)}
                  disabled={loading}
                >
                  <option value="cajero">Cajero</option>
                  <option value="registrador">Registrador</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="mb-0">
                <label className="form-label">
                  {editingId ? 'Nueva contraseña (dejar vacío para mantener)' : 'Contraseña'}
                </label>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => onChangePassword(e.target.value)}
                  required={!editingId}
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
                {loading
                  ? 'Guardando...'
                  : editingId
                    ? 'Guardar cambios'
                    : 'Crear usuario'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
