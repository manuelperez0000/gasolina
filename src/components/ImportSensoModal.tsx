import { useRef, useState, type DragEvent } from 'react'
import { FaFileExcel, FaFileUpload } from 'react-icons/fa'
import { isValidExcelFile } from '../utils/sensoUtils'

interface ImportSensoModalProps {
  open: boolean
  loading: boolean
  onClose: () => void
  onImport: (file: File) => Promise<void>
}

export default function ImportSensoModal({
  open,
  loading,
  onClose,
  onImport,
}: ImportSensoModalProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)

  if (!open) return null

  const handleFileSelection = (file: File | undefined) => {
    if (!file) return
    if (!isValidExcelFile(file)) {
      setSelectedFile(null)
      setFileError('Extensión no válida. Selecciona un archivo .xlsx o .xls.')
      return
    }
    setFileError(null)
    setSelectedFile(file)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    if (loading) return
    handleFileSelection(e.dataTransfer.files?.[0])
  }

  const handleClose = () => {
    if (loading) return
    setSelectedFile(null)
    setFileError(null)
    setIsDragging(false)
    onClose()
  }

  const handleConfirmImport = async () => {
    if (!selectedFile || loading) return
    await onImport(selectedFile)
    setSelectedFile(null)
    setFileError(null)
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
        onClick={handleClose}
        style={{ zIndex: 2000 }}
      />
      <div
        className="modal-dialog modal-dialog-centered"
        role="document"
        style={{ zIndex: 2005 }}
      >
        <div className="modal-content shadow">
          <div className="modal-header">
            <h5 className="modal-title d-flex align-items-center gap-2">
              <FaFileExcel className="text-success" />
              Importar senso desde Excel
            </h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar"
              onClick={handleClose}
              disabled={loading}
            />
          </div>

          <div className="modal-body">
            <p className="text-muted small mb-3">
              Sube un archivo Excel (<strong>.xlsx</strong> o <strong>.xls</strong>) con las
              columnas <strong>Placa</strong>, <strong>Tipo de vehículo</strong> y{' '}
              <strong>Comunidad</strong>. Solo se agregarán los vehículos que no estén
              registrados.
            </p>

            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.xls"
              className="d-none"
              onChange={(e) => {
                handleFileSelection(e.target.files?.[0])
                e.target.value = ''
              }}
            />

            <div
              role="button"
              tabIndex={0}
              onClick={() => !loading && inputRef.current?.click()}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !loading) {
                  inputRef.current?.click()
                }
              }}
              onDragOver={(e) => {
                e.preventDefault()
                if (!loading) setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`border border-2 rounded-3 p-4 text-center ${
                isDragging
                  ? 'border-primary bg-primary bg-opacity-10'
                  : 'border-secondary-subtle bg-light'
              }`}
              style={{ borderStyle: 'dashed', cursor: loading ? 'not-allowed' : 'pointer' }}
            >
              <FaFileUpload
                size={32}
                className={`mb-2 ${selectedFile ? 'text-success' : 'text-secondary'}`}
              />
              {selectedFile ? (
                <div>
                  <div className="fw-semibold text-dark">{selectedFile.name}</div>
                  <small className="text-muted">
                    {(selectedFile.size / 1024).toFixed(1)} KB • Haz clic para cambiar
                  </small>
                </div>
              ) : (
                <div>
                  <div className="fw-semibold">
                    Arrastra tu archivo Excel aquí
                  </div>
                  <small className="text-muted">
                    o haz clic para seleccionarlo desde tu equipo
                  </small>
                </div>
              )}
            </div>

            {fileError && (
              <div className="alert alert-danger py-2 px-3 mt-3 mb-0 small" role="alert">
                {fileError}
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={handleClose}
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleConfirmImport}
              disabled={!selectedFile || loading}
            >
              {loading ? 'Importando...' : 'Importar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
