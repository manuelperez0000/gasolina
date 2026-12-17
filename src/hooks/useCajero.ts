import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { collection, query, where, orderBy, onSnapshot, updateDoc, doc } from 'firebase/firestore'
import { db } from '../db/firebase'
import type { RegistroGasolina } from '../types'

const REGISTROS_COLLECTION = 'registros_gasolina'

function getTodayRange(): { start: Date; end: Date } {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const end = new Date(start.getTime() + 86400000)
  return { start, end }
}

interface UseCajeroReturn {
  registros: RegistroGasolina[]
  statusFilter: 'todos' | 'surtidos' | 'no-surtidos'
  setStatusFilter: React.Dispatch<React.SetStateAction<'todos' | 'surtidos' | 'no-surtidos'>>
  statusCounts: Record<'todos' | 'surtidos' | 'no-surtidos', number>
  loading: boolean
  selectedRegistro: RegistroGasolina | null
  modalOpen: boolean
  modalLitros: string
  setModalLitros: React.Dispatch<React.SetStateAction<string>>
  openModal: (registro: RegistroGasolina) => void
  closeModal: () => void
  handleSaveLitros: (e: FormEvent<HTMLFormElement>) => Promise<void>
}

export function useCajero(): UseCajeroReturn {
  const [registros, setRegistros] = useState<RegistroGasolina[]>([])
  const [statusFilter, setStatusFilter] = useState<'todos' | 'surtidos' | 'no-surtidos'>('todos')
  const [loading, setLoading] = useState(true)
  const [selectedRegistro, setSelectedRegistro] = useState<RegistroGasolina | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalLitros, setModalLitros] = useState('')

  const fetchRegistros = useCallback(() => {
    const { start, end } = getTodayRange()
    const q = query(
      collection(db, REGISTROS_COLLECTION),
      where('fecha', '>=', start),
      where('fecha', '<', end),
      orderBy('fecha', 'desc'),
    )

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as RegistroGasolina)
        docs.sort((a, b) => {
          const aTime = a.fecha instanceof Date ? a.fecha.getTime() : 0
          const bTime = b.fecha instanceof Date ? b.fecha.getTime() : 0
          return bTime - aTime
        })
        setRegistros(docs)
        setLoading(false)
      },
      (error) => {
        console.error('Error en la suscripción de registros de cajero:', error)
        setRegistros([])
        setLoading(false)
      },
    )

    return unsubscribe
  }, [])

  const openModal = useCallback((registro: RegistroGasolina) => {
    setSelectedRegistro(registro)
    const defaultLitros = registro.litros != null && registro.litros > 0
      ? String(registro.litros)
      : registro.tipoVehiculo === 'moto'
      ? '10'
      : registro.tipoVehiculo === 'carro'
      ? '25'
      : ''
    setModalLitros(defaultLitros)
    setModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setModalOpen(false)
    setSelectedRegistro(null)
  }, [])

  const statusCounts = registros.reduce(
    (counts, registro) => {
      counts.todos += 1
      if ((registro.litros ?? 0) > 0) counts.surtidos += 1
      else counts['no-surtidos'] += 1
      return counts
    },
    { todos: 0, surtidos: 0, 'no-surtidos': 0 } as Record<'todos' | 'surtidos' | 'no-surtidos', number>,
  )

  const registrosFiltrados = registros.filter((registro) => {
    if (statusFilter === 'todos') return true
    return statusFilter === 'surtidos'
      ? (registro.litros ?? 0) > 0
      : (registro.litros ?? 0) === 0
  })

  const handleSaveLitros = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      if (!selectedRegistro?.id) return

      setLoading(true)
      try {
        await updateDoc(doc(db, REGISTROS_COLLECTION, selectedRegistro.id), {
          litros: Number(modalLitros) || 0,
        })
        closeModal()
      } catch (error) {
        console.error('Error al actualizar litros:', error)
      } finally {
        setLoading(false)
      }
    },
    [closeModal, modalLitros, selectedRegistro],
  )

  useEffect(() => {
    const unsubscribe = fetchRegistros()
    return () => unsubscribe()
  }, [fetchRegistros])

  return {
    registros: registrosFiltrados,
    statusFilter,
    setStatusFilter,
    statusCounts,
    loading,
    selectedRegistro,
    modalOpen,
    modalLitros,
    setModalLitros,
    openModal,
    closeModal,
    handleSaveLitros,
  }
}
