import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore'
import { toast } from 'react-toastify'
import { db } from '../db/firebase'
import type { TipoVehiculo, VehiculoSenso } from '../types'
import { useUserStore } from '../stores/useUserStore'
import {
  DEFAULT_COMUNIDAD,
  filterVehiculosSenso,
  getNuevosVehiculosParaImportar,
  hasDuplicatePlaca,
  normalizeComunidad,
  normalizePlaca,
  parseSensoExcel,
  validateVehiculoSenso,
} from '../utils/sensoUtils'

const SENSO_COLLECTION = 'senso'
const REGISTROS_COLLECTION = 'registros_gasolina'

export type SensoStatusFilter = 'todos' | 'surtidos' | 'registrados' | 'no-surtidos'

function getTodayRange(): { start: Date; end: Date } {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const end = new Date(start.getTime() + 86400000)
  return { start, end }
}

function toDate(value: unknown): Date | null {
  if (value instanceof Date) return value
  if (value && typeof (value as { toDate?: unknown }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate()
  }
  return null
}

export function useSenso() {
  const [vehiculos, setVehiculos] = useState<VehiculoSenso[]>([])
  const [placasRegistradas, setPlacasRegistradas] = useState<Set<string>>(new Set())
  const [placasSurtidas, setPlacasSurtidas] = useState<Set<string>>(new Set())
  const [litrosPorPlaca, setLitrosPorPlaca] = useState<Record<string, number>>({})
  const user = useUserStore((state) => state.user)
  const [loading, setLoading] = useState(false)
  const [placa, setPlaca] = useState('')
  const [tipoVehiculo, setTipoVehiculo] = useState<TipoVehiculo>('carro')
  const [comunidad, setComunidad] = useState(DEFAULT_COMUNIDAD)
  const [search, setSearch] = useState('')
  const [editingVehiculo, setEditingVehiculo] = useState<VehiculoSenso | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<VehiculoSenso | null>(null)
  const [importModalOpen, setImportModalOpen] = useState(false)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [bulkSurtirOpen, setBulkSurtirOpen] = useState(false)
  const [surtirLitros, setSurtirLitros] = useState({
    moto: 10,
    carro: 25,
    lancha: 100,
  })
  const [statusFilter, setStatusFilter] = useState<SensoStatusFilter>('todos')

  const cargarVehiculos = useCallback(async () => {
    setLoading(true)
    try {
      const q = query(collection(db, SENSO_COLLECTION), orderBy('placa', 'asc'))
      const [sensoSnapshot, registrosSnapshot] = await Promise.all([
        getDocs(q),
        getDocs(collection(db, REGISTROS_COLLECTION)),
      ])
      const docs = sensoSnapshot.docs.map(
        (d) => ({ id: d.id, ...d.data() }) as VehiculoSenso,
      )
      const { start, end } = getTodayRange()
      const registrosHoy = registrosSnapshot.docs.filter((d) => {
        const fecha = toDate(d.data().fecha)
        return fecha !== null && fecha >= start && fecha < end
      })
      const placas = new Set<string>()
      const surtidas = new Set<string>()
      const litrosPorPlacaHoy: Record<string, number> = {}
      registrosHoy.forEach((d) => {
        const data = d.data()
        const placa = normalizePlaca(String(data.placa ?? ''))
        if (!placa) return
        placas.add(placa)
        litrosPorPlacaHoy[placa] =
          (litrosPorPlacaHoy[placa] ?? 0) + (Number(data.litros) || 0)
        if ((litrosPorPlacaHoy[placa] ?? 0) > 0) surtidas.add(placa)
      })
      setVehiculos(docs)
      setPlacasRegistradas(placas)
      setPlacasSurtidas(surtidas)
      setLitrosPorPlaca(litrosPorPlacaHoy)
    } catch (error) {
      console.error('Error al cargar senso:', error)
      toast.error('Error al cargar el senso de vehículos')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    cargarVehiculos()
  }, [cargarVehiculos])

  const resetForm = useCallback(() => {
    setPlaca('')
    setTipoVehiculo('carro')
    setComunidad(DEFAULT_COMUNIDAD)
  }, [])

  const startEdit = useCallback((vehiculo: VehiculoSenso) => {
    setEditingVehiculo(vehiculo)
  }, [])

  const cancelEdit = useCallback(() => {
    setEditingVehiculo(null)
  }, [])

  const saveEdit = useCallback(
    async (
      id: string,
      data: { placa: string; tipoVehiculo: TipoVehiculo; comunidad: string },
    ) => {
      const validationError = validateVehiculoSenso(data.placa, data.tipoVehiculo)
      if (validationError) {
        toast.error(validationError)
        return
      }

      if (hasDuplicatePlaca(vehiculos, data.placa, id)) {
        toast.error('Ya existe un vehículo registrado con esa placa.')
        return
      }

      setLoading(true)
      try {
        await updateDoc(doc(db, SENSO_COLLECTION, id), {
          placa: normalizePlaca(data.placa),
          tipoVehiculo: data.tipoVehiculo,
          comunidad: normalizeComunidad(data.comunidad),
        })
        toast.success('Vehículo actualizado exitosamente')
        setEditingVehiculo(null)
        await cargarVehiculos()
      } catch (error) {
        console.error('Error al actualizar vehículo en senso:', error)
        toast.error('Error al actualizar el vehículo')
      } finally {
        setLoading(false)
      }
    },
    [vehiculos, cargarVehiculos],
  )

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()

      const validationError = validateVehiculoSenso(placa, tipoVehiculo)
      if (validationError) {
        toast.error(validationError)
        return
      }

      if (hasDuplicatePlaca(vehiculos, placa)) {
        toast.error('Ya existe un vehículo registrado con esa placa.')
        return
      }

      const payload: Omit<VehiculoSenso, 'id'> = {
        placa: normalizePlaca(placa),
        tipoVehiculo,
        comunidad: normalizeComunidad(comunidad),
      }

      setLoading(true)
      try {
        await addDoc(collection(db, SENSO_COLLECTION), payload)
        toast.success('Vehículo registrado en el senso')
        resetForm()
        setAddModalOpen(false)
        await cargarVehiculos()
      } catch (error) {
        console.error('Error al guardar vehículo en senso:', error)
        toast.error('Error al guardar el vehículo')
      } finally {
        setLoading(false)
      }
    },
    [placa, tipoVehiculo, comunidad, vehiculos, resetForm, cargarVehiculos],
  )

  const requestDelete = useCallback((vehiculo: VehiculoSenso) => {
    setDeleteTarget(vehiculo)
  }, [])

  const cancelDelete = useCallback(() => {
    setDeleteTarget(null)
  }, [])

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget?.id) return

    setLoading(true)
    try {
      await deleteDoc(doc(db, SENSO_COLLECTION, deleteTarget.id))
      toast.success('Vehículo eliminado del senso')
      if (editingVehiculo?.id === deleteTarget.id) {
        setEditingVehiculo(null)
      }
      setDeleteTarget(null)
      await cargarVehiculos()
    } catch (error) {
      console.error('Error al eliminar vehículo del senso:', error)
      toast.error('Error al eliminar el vehículo')
    } finally {
      setLoading(false)
    }
  }, [deleteTarget, editingVehiculo?.id, cargarVehiculos])

  const openImportModal = useCallback(() => setImportModalOpen(true), [])
  const closeImportModal = useCallback(() => setImportModalOpen(false), [])
  const openAddModal = useCallback(() => {
    resetForm()
    setAddModalOpen(true)
  }, [resetForm])
  const closeAddModal = useCallback(() => {
    resetForm()
    setAddModalOpen(false)
  }, [resetForm])

  const importarExcel = useCallback(
    async (file: File) => {
      setLoading(true)
      try {
        const importados = await parseSensoExcel(file)
        if (importados.length === 0) {
          toast.info('No se encontraron vehículos válidos en el archivo.')
          return
        }

        const nuevos = getNuevosVehiculosParaImportar(vehiculos, importados)
        if (nuevos.length === 0) {
          toast.info('Todos los vehículos del archivo ya están registrados en el senso.')
          setImportModalOpen(false)
          return
        }

        await Promise.all(
          nuevos.map((v) => addDoc(collection(db, SENSO_COLLECTION), v)),
        )
        toast.success(`Se importaron ${nuevos.length} vehículo(s) nuevos.`)
        setImportModalOpen(false)
        await cargarVehiculos()
      } catch (error) {
        console.error('Error al importar senso desde Excel:', error)
        const message =
          error instanceof Error
            ? error.message
            : 'Error al importar el archivo Excel'
        toast.error(message)
      } finally {
        setLoading(false)
      }
    },
    [vehiculos, cargarVehiculos],
  )

  const vehiculosFiltrados = useMemo(() => {
    const porBusqueda = filterVehiculosSenso(vehiculos, search)
    if (statusFilter === 'todos') return porBusqueda

    return porBusqueda.filter((vehiculo) => {
      const placa = normalizePlaca(vehiculo.placa)
      const registrado = placasRegistradas.has(placa)
      const surtido = placasSurtidas.has(placa)
      if (statusFilter === 'surtidos') return surtido
      if (statusFilter === 'registrados') return registrado && !surtido
      return !registrado
    })
  }, [vehiculos, search, statusFilter, placasRegistradas, placasSurtidas])

  const statusCounts = useMemo(() => {
    const counts = { todos: vehiculos.length, surtidos: 0, registrados: 0, 'no-surtidos': 0 }
    vehiculos.forEach((vehiculo) => {
      const placa = normalizePlaca(vehiculo.placa)
      if (placasSurtidas.has(placa)) counts.surtidos += 1
      else if (placasRegistradas.has(placa)) counts.registrados += 1
      else counts['no-surtidos'] += 1
    })
    return {
      todos: counts.todos,
      surtidos: counts.surtidos,
      registrados: counts.registrados,
      'no-surtidos': counts['no-surtidos'],
    }
  }, [vehiculos, placasRegistradas, placasSurtidas])

  const allSelected =
    vehiculosFiltrados.length > 0 &&
    vehiculosFiltrados.every((v) => v.id && selectedIds.includes(v.id))

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }, [])

  const toggleSelectAll = useCallback(() => {
    if (allSelected) {
      setSelectedIds([])
      return
    }
    const ids = vehiculosFiltrados
      .map((v) => v.id)
      .filter((id): id is string => Boolean(id))
    setSelectedIds(ids)
  }, [allSelected, vehiculosFiltrados])

  const requestBulkDelete = useCallback(() => {
    if (selectedIds.length === 0) return
    setBulkDeleteOpen(true)
  }, [selectedIds.length])

  const cancelBulkDelete = useCallback(() => {
    setBulkDeleteOpen(false)
  }, [])

  const confirmBulkDelete = useCallback(async () => {
    if (selectedIds.length === 0) return

    setLoading(true)
    try {
      await Promise.all(
        selectedIds.map((id) => deleteDoc(doc(db, SENSO_COLLECTION, id))),
      )
      toast.success(`Se eliminaron ${selectedIds.length} vehículo(s) del senso`)
      if (editingVehiculo?.id && selectedIds.includes(editingVehiculo.id)) {
        setEditingVehiculo(null)
      }
      setSelectedIds([])
      setBulkDeleteOpen(false)
      await cargarVehiculos()
    } catch (error) {
      console.error('Error al eliminar vehículos en lote:', error)
      toast.error('Error al eliminar los vehículos seleccionados')
    } finally {
      setLoading(false)
    }
  }, [selectedIds, editingVehiculo?.id, cargarVehiculos])

  const bulkSurtirCounts = useMemo(() => {
    const counts = { moto: 0, carro: 0, lancha: 0 }
    vehiculos
      .filter((vehiculo) =>
        vehiculo.id &&
        selectedIds.includes(vehiculo.id) &&
        !placasSurtidas.has(normalizePlaca(vehiculo.placa)),
      )
      .forEach((vehiculo) => {
        counts[vehiculo.tipoVehiculo] += 1
      })
    return counts
  }, [vehiculos, selectedIds, placasSurtidas])

  const requestBulkSurtir = useCallback(() => {
    if (selectedIds.length === 0) return
    setBulkSurtirOpen(true)
  }, [selectedIds.length])

  const cancelBulkSurtir = useCallback(() => {
    setBulkSurtirOpen(false)
  }, [])

  const setSurtirLitrosPorTipo = useCallback(
    (tipo: 'moto' | 'carro' | 'lancha', value: number) => {
      setSurtirLitros((prev) => ({ ...prev, [tipo]: value }))
    },
    [],
  )

  const confirmBulkSurtir = useCallback(async () => {
    if (selectedIds.length === 0) return
    const username = user?.username
    if (!username) {
      toast.error('Usuario no autenticado')
      return
    }

    const seleccionados = vehiculos
      .filter((vehiculo) => vehiculo.id && selectedIds.includes(vehiculo.id))
      .filter((vehiculo, index, items) =>
        items.findIndex((item) => normalizePlaca(item.placa) === normalizePlaca(vehiculo.placa)) === index,
      )

    setLoading(true)
    try {
      const registrosSnapshot = await getDocs(collection(db, REGISTROS_COLLECTION))
      const { start, end } = getTodayRange()
      const registrosHoy = registrosSnapshot.docs.filter((d) => {
        const fecha = toDate(d.data().fecha)
        return fecha !== null && fecha >= start && fecha < end
      })
      const porRegistrar = seleccionados.filter((vehiculo) => {
        const placa = normalizePlaca(vehiculo.placa)
        return !registrosHoy.some(
          (d) => normalizePlaca(String(d.data().placa ?? '')) === placa &&
            (Number(d.data().litros) || 0) > 0,
        )
      })
      if (porRegistrar.length === 0) {
        toast.info('Los vehículos seleccionados ya están surtidos hoy.')
        return
      }

      const now = new Date()
      await Promise.all(porRegistrar.map(async (vehiculo) => {
        const placa = normalizePlaca(vehiculo.placa)
        const registroCero = registrosHoy.find(
          (d) => normalizePlaca(String(d.data().placa ?? '')) === placa &&
            (Number(d.data().litros) || 0) === 0,
        )
        if (registroCero) {
          await updateDoc(doc(db, REGISTROS_COLLECTION, registroCero.id), {
            litros: surtirLitros[vehiculo.tipoVehiculo],
          })
          return
        }
        await addDoc(collection(db, REGISTROS_COLLECTION), {
            placa: normalizePlaca(vehiculo.placa),
            fecha: now,
            registradoPor: username,
            litros: surtirLitros[vehiculo.tipoVehiculo],
            comunidad: normalizeComunidad(vehiculo.comunidad) || 'La Horqueta',
            apoyo: 'general',
            tipoVehiculo: vehiculo.tipoVehiculo,
          })
      }))
      toast.success(`Se surtieron ${porRegistrar.length} vehículo(s).`)
      setSelectedIds([])
      setBulkSurtirOpen(false)
      await cargarVehiculos()
    } catch (error) {
      console.error('Error al surtir vehículos seleccionados:', error)
      toast.error('Error al registrar los vehículos seleccionados')
    } finally {
      setLoading(false)
    }
  }, [selectedIds, vehiculos, user?.username, surtirLitros, cargarVehiculos])

  return {
    vehiculos: vehiculosFiltrados,
    totalVehiculos: vehiculos.length,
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
    bulkSurtirOpen,
    bulkSurtirCounts,
    surtirLitros,
    toggleSelect,
    toggleSelectAll,
    requestBulkDelete,
    cancelBulkDelete,
    confirmBulkDelete,
    requestBulkSurtir,
    cancelBulkSurtir,
    confirmBulkSurtir,
    setSurtirLitrosPorTipo,
  }
}
