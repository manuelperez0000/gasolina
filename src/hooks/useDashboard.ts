/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useEffect, type FormEvent } from 'react'
import { useUserStore } from '../stores/useUserStore'
import { toast } from 'react-toastify'
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from 'firebase/firestore'
import { db } from '../db/firebase'
import type { RegistroGasolina, SubmitResult, UseDashboardReturn } from '../types'

const REGISTROS_COLLECTION = 'registros_gasolina'
const SENSO_COLLECTION = 'senso'

function getTodayRange(): { start: Date; end: Date } {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const end = new Date(start.getTime() + 86400000)
  return { start, end }
}

function getRangeFromFecha(fechaStr: string): { start: Date; end: Date } {
  const parts = fechaStr.split('-').map((p) => Number(p))
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return getTodayRange()
  }
  const start = new Date(parts[0], parts[1] - 1, parts[2])
  const end = new Date(start.getTime() + 86400000)
  return { start, end }
}

function toDate(value: unknown): Date | null {
  if (value instanceof Date) return value
  if (value && typeof (value as any).toDate === 'function') {
    return (value as any).toDate()
  }
  return null
}

export function useDashboard(): UseDashboardReturn {

  const [registros, setRegistros] = useState<RegistroGasolina[]>([])
  const [loading, setLoading] = useState(false)
  const [placa, setPlaca] = useState('')
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingPlaca, setEditingPlaca] = useState('')
  const [editingRegistro, setEditingRegistro] = useState<RegistroGasolina | null>(null)

  const [litros, setLitros] = useState<string>('')
  const [fecha, setFecha] = useState<string>(() => {
    const d = new Date()
    return d.toISOString().slice(0, 10)
  })
  const [comunidad, setComunidad] = useState<string>(() => 'La Horqueta')
  const [apoyo, setApoyo] = useState<string>(() => 'general')

  const buscarRegistrosHoy = useCallback(async () => {
    // no-op: real-time snapshot handles updates
  }, [])

  const user = useUserStore((s) => s.user)

  const registrarPlaca = useCallback(
    async (placaValue: string) => {
      const usernameValue = user?.username
      if (!usernameValue) {
        return { success: false, message: 'Usuario no autenticado' }
      }
      const placaUpper = placaValue.toUpperCase().trim()
      if (!placaUpper) {
        return { success: false, message: 'Ingrese una placa válida' }
      }

      setLoading(true)
      try {
        const sensoQuery = query(
          collection(db, SENSO_COLLECTION),
          where('placa', '==', placaUpper),
        )
        const sensoSnapshot = await getDocs(sensoQuery)

        if (sensoSnapshot.empty) {
          return {
            success: false,
            message: 'Este vehículo no se encuentra en el senso',
          }
        }

        const tipoVehiculoSenso = sensoSnapshot.docs[0].data().tipoVehiculo
        if (
          tipoVehiculoSenso !== 'moto' &&
          tipoVehiculoSenso !== 'carro' &&
          tipoVehiculoSenso !== 'lancha'
        ) {
          return {
            success: false,
            message: 'El vehículo no tiene un tipo válido configurado en el senso',
          }
        }

        const { start, end } = getRangeFromFecha(fecha)
        const q = query(
          collection(db, REGISTROS_COLLECTION),
          where('placa', '==', placaUpper),
        )
        const snapshot = await getDocs(q)

        const existingToday = snapshot.docs.some((snapDoc) => {
          const data = snapDoc.data() as { fecha?: unknown }
          const f = toDate(data.fecha)
          return f !== null && f >= start && f < end
        })

        if (existingToday) {
          return {
            success: false,
            message: `Esta placa ya surtió gasolina el ${fecha}`,
          }
        }

        // prepare fecha value: use selected fecha (YYYY-MM-DD) with current time
        const now = new Date()
        const parts = fecha.split('-').map((p) => Number(p))
        const fechaValue = new Date(
          parts[0],
          parts[1] - 1,
          parts[2],
          now.getHours(),
          now.getMinutes(),
          now.getSeconds(),
          now.getMilliseconds(),
        )

        await addDoc(collection(db, REGISTROS_COLLECTION), {
          placa: placaUpper,
          fecha: fechaValue,
          registradoPor: usernameValue,
          litros: Number(litros) || 0,
          comunidad: comunidad || 'La Horqueta',
          apoyo: apoyo || 'general',
          tipoVehiculo: tipoVehiculoSenso,
        })

        return { success: true, message: '¡Registrado con éxito!' }
      } catch (error) {
        console.error('Error al registrar placa:', error)
        const message =
          error instanceof Error
            ? error.message
            : 'Error al registrar la placa'
        return { success: false, message }
      } finally {
        setLoading(false)
      }
    },
    [user, fecha, litros, comunidad, apoyo],
  )

  const editarPlaca = useCallback(
    async (id: string, nuevaPlaca: string) => {
      const placaUpper = nuevaPlaca.toUpperCase().trim()
      if (!placaUpper) {
        return { success: false, message: 'Ingrese una placa válida' }
      }

      setLoading(true)
      try {
        const sensoQuery = query(
          collection(db, SENSO_COLLECTION),
          where('placa', '==', placaUpper),
        )
        const sensoSnapshot = await getDocs(sensoQuery)

        if (sensoSnapshot.empty) {
          return {
            success: false,
            message: 'Este vehículo no se encuentra en el senso',
          }
        }

        const { start, end } = getRangeFromFecha(fecha)
        const q = query(
          collection(db, REGISTROS_COLLECTION),
          where('placa', '==', placaUpper),
        )
        const snapshot = await getDocs(q)

        const existingToday = snapshot.docs.some((docSnapshot) => {
          if (docSnapshot.id === id) return false
          const data = docSnapshot.data() as { fecha?: unknown }
          const f = toDate(data.fecha)
          return f !== null && f >= start && f < end
        })

        if (existingToday) {
          return {
            success: false,
            message: `Esta placa ya surtió gasolina el ${fecha}`,
          }
        }

        await updateDoc(doc(db, REGISTROS_COLLECTION, id), {
          placa: placaUpper,
        })

        const result = { success: true, message: 'Placa actualizada correctamente' }
        setSubmitResult(result)
        return result
      } catch (error) {
        console.error('Error al editar placa:', error)
        const message =
          error instanceof Error
            ? error.message
            : 'Error al editar la placa'
        const result = { success: false, message }
        setSubmitResult(result)
        return result
      } finally {
        setLoading(false)
      }
    },
    [fecha],
  )

  const eliminarPlaca = useCallback(
    async (id: string) => {
      setLoading(true)
      try {
        await deleteDoc(doc(db, REGISTROS_COLLECTION, id))
        const result = { success: true, message: 'Placa eliminada correctamente' }
        setSubmitResult(result)
        return result
      } catch (error) {
        console.error('Error al eliminar placa:', error)
        const message =
          error instanceof Error
            ? error.message
            : 'Error al eliminar la placa'
        const result = { success: false, message }
        setSubmitResult(result)
        return result
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault()
      const result = await registrarPlaca(placa)
      if (result.success) {
        setPlaca('')
      }
      setSubmitResult(result)
      return result
    },
    [placa, registrarPlaca],
  )

  // suscripción en tiempo real a los registros de hoy
  useEffect(() => {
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
        const docs = snapshot.docs.map(
          (d) => ({ id: d.id, ...d.data() }) as RegistroGasolina,
        )
        docs.sort((a, b) => {
          const aTime = a.fecha instanceof Date ? a.fecha.getTime() : 0
          const bTime = b.fecha instanceof Date ? b.fecha.getTime() : 0
          return bTime - aTime
        })
        setRegistros(docs)
        setLoading(false)
      },
      () => {
        setLoading(false)
      },
    )

    return () => unsubscribe()
  }, [])

  // mostrar notificación cuando cambie submitResult
  useEffect(() => {
    if (!submitResult) return
    if (submitResult.success) {
      toast.success(submitResult.message)
    } else {
      toast.error(submitResult.message)
    }
  }, [submitResult])

  const handleStartEdit = (registro: { id?: string; placa: string }) => {
    if (!registro.id) return
    setEditingId(registro.id)
    setEditingPlaca(registro.placa)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditingPlaca('')
  }

  const handleSaveEdit = async (id: string) => {
    const result = await editarPlaca(id, editingPlaca)
    if (result.success) {
      handleCancelEdit()
    }
  }

  const handleDelete = async (id?: string) => {
    if (!id) return
    await eliminarPlaca(id)
  }

  const openEditModal = useCallback((registro: RegistroGasolina) => {
    setEditingRegistro(registro)
  }, [])

  const closeEditModal = useCallback(() => {
    setEditingRegistro(null)
  }, [])

  const saveEditRegistro = useCallback(
    async (
      id: string,
      data: {
        placa: string
        litros: number
        comunidad: string
        apoyo: string
        fecha: string
      },
    ) => {
      const placaUpper = data.placa.toUpperCase().trim()
      if (!placaUpper) {
        toast.error('Ingrese una placa válida')
        return
      }

      setLoading(true)
      try {
        const { start, end } = getRangeFromFecha(data.fecha)
        const q = query(
          collection(db, REGISTROS_COLLECTION),
          where('placa', '==', placaUpper),
        )
        const snapshot = await getDocs(q)

        const existingOnDate = snapshot.docs.some((docSnapshot) => {
          if (docSnapshot.id === id) return false
          const docData = docSnapshot.data() as { fecha?: unknown }
          const f = toDate(docData.fecha)
          return f !== null && f >= start && f < end
        })

        if (existingOnDate) {
          toast.error(`Esta placa ya surtió gasolina el ${data.fecha}`)
          return
        }

        const sensoQuery = query(
          collection(db, SENSO_COLLECTION),
          where('placa', '==', placaUpper),
        )
        const sensoSnapshot = await getDocs(sensoQuery)
        if (sensoSnapshot.empty) {
          toast.error('Este vehículo no se encuentra en el senso')
          return
        }
        const tipoVehiculoSenso = sensoSnapshot.docs[0].data().tipoVehiculo
        if (
          tipoVehiculoSenso !== 'moto' &&
          tipoVehiculoSenso !== 'carro' &&
          tipoVehiculoSenso !== 'lancha'
        ) {
          toast.error('El vehículo no tiene un tipo válido configurado en el senso')
          return
        }

        const now = new Date()
        const parts = data.fecha.split('-').map((p) => Number(p))
        const fechaValue = new Date(
          parts[0],
          parts[1] - 1,
          parts[2],
          now.getHours(),
          now.getMinutes(),
          now.getSeconds(),
          now.getMilliseconds(),
        )

        await updateDoc(doc(db, REGISTROS_COLLECTION, id), {
          placa: placaUpper,
          tipoVehiculo: tipoVehiculoSenso,
          litros: data.litros,
          comunidad: data.comunidad,
          apoyo: data.apoyo,
          fecha: fechaValue,
        })

        toast.success('Registro actualizado correctamente')
        setEditingRegistro(null)
      } catch (error) {
        console.error('Error al actualizar registro:', error)
        toast.error('Error al actualizar el registro')
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  return {
    registros,
    loading,
    placa,
    setPlaca,
    handleSubmit,
    buscarRegistrosHoy,
    submitResult,
    editarPlaca,
    eliminarPlaca,
    editingId,
    editingPlaca,
    setEditingId,
    setEditingPlaca,
    handleStartEdit,
    handleSaveEdit,
    handleDelete,
    handleCancelEdit,
    editingRegistro,
    openEditModal,
    closeEditModal,
    saveEditRegistro,
    litros,
    setLitros,
    fecha,
    setFecha,
    comunidad,
    setComunidad,
    apoyo,
    setApoyo,
  }
}
