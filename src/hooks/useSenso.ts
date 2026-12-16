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
import {
  DEFAULT_COMUNIDAD,
  filterVehiculosSenso,
  hasDuplicatePlaca,
  normalizeComunidad,
  normalizePlaca,
  validateVehiculoSenso,
} from '../utils/sensoUtils'

const SENSO_COLLECTION = 'senso'

export function useSenso() {
  const [vehiculos, setVehiculos] = useState<VehiculoSenso[]>([])
  const [loading, setLoading] = useState(false)
  const [placa, setPlaca] = useState('')
  const [tipoVehiculo, setTipoVehiculo] = useState<TipoVehiculo>('carro')
  const [comunidad, setComunidad] = useState(DEFAULT_COMUNIDAD)
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<VehiculoSenso | null>(null)

  const cargarVehiculos = useCallback(async () => {
    setLoading(true)
    try {
      const q = query(collection(db, SENSO_COLLECTION), orderBy('placa', 'asc'))
      const snapshot = await getDocs(q)
      const docs = snapshot.docs.map(
        (d) => ({ id: d.id, ...d.data() }) as VehiculoSenso,
      )
      setVehiculos(docs)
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
    setEditingId(null)
  }, [])

  const startEdit = useCallback((vehiculo: VehiculoSenso) => {
    setEditingId(vehiculo.id ?? null)
    setPlaca(vehiculo.placa)
    setTipoVehiculo(vehiculo.tipoVehiculo)
    setComunidad(vehiculo.comunidad || DEFAULT_COMUNIDAD)
  }, [])

  const cancelEdit = useCallback(() => {
    resetForm()
  }, [resetForm])

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()

      const validationError = validateVehiculoSenso(placa, tipoVehiculo)
      if (validationError) {
        toast.error(validationError)
        return
      }

      if (hasDuplicatePlaca(vehiculos, placa, editingId)) {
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
        if (editingId) {
          await updateDoc(doc(db, SENSO_COLLECTION, editingId), payload)
          toast.success('Vehículo actualizado exitosamente')
        } else {
          await addDoc(collection(db, SENSO_COLLECTION), payload)
          toast.success('Vehículo registrado en el senso')
        }
        resetForm()
        await cargarVehiculos()
      } catch (error) {
        console.error('Error al guardar vehículo en senso:', error)
        toast.error('Error al guardar el vehículo')
      } finally {
        setLoading(false)
      }
    },
    [placa, tipoVehiculo, comunidad, editingId, vehiculos, resetForm, cargarVehiculos],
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
      if (editingId === deleteTarget.id) {
        resetForm()
      }
      setDeleteTarget(null)
      await cargarVehiculos()
    } catch (error) {
      console.error('Error al eliminar vehículo del senso:', error)
      toast.error('Error al eliminar el vehículo')
    } finally {
      setLoading(false)
    }
  }, [deleteTarget, editingId, resetForm, cargarVehiculos])

  const vehiculosFiltrados = useMemo(
    () => filterVehiculosSenso(vehiculos, search),
    [vehiculos, search],
  )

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
    editingId,
    deleteTarget,
    handleSubmit,
    startEdit,
    cancelEdit,
    requestDelete,
    cancelDelete,
    confirmDelete,
  }
}
