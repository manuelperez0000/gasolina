import { useCallback, useEffect, useState } from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../db/firebase'
import { toast } from 'react-toastify'
import type { UserRole, Usuario } from '../types'

const USERS_COLLECTION = 'usuarios'

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message
  const err = error as Record<string, unknown>
  return String(err?.message ?? 'Error al procesar la solicitud')
}

export function useUserAdmin() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(false)
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [tipo, setTipo] = useState<UserRole>('cajero')
  const [password, setPassword] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const cargarUsuarios = useCallback(async () => {
    try {
      const snapshot = await getDocs(collection(db, USERS_COLLECTION))
      const docs = snapshot.docs.map(
        (d) => ({ id: d.id, ...d.data() }) as Usuario,
      )
      setUsuarios(docs)
    } catch {
      toast.error('Error al cargar usuarios')
    }
  }, [])

  useEffect(() => {
    cargarUsuarios()
  }, [cargarUsuarios])

  const resetForm = () => {
    setNombre('')
    setCorreo('')
    setTipo('cajero')
    setPassword('')
    setEditingId(null)
  }

  const openAddModal = () => {
    resetForm()
    setModalOpen(true)
  }

  const startEdit = (usuario: Usuario) => {
    setEditingId(usuario.id ?? null)
    setNombre(usuario.username)
    setCorreo(usuario.email)
    setTipo(usuario.rol)
    setPassword('')
    setModalOpen(true)
  }

  const cancelEdit = () => {
    resetForm()
    setModalOpen(false)
  }

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      setLoading(true)

      if (!nombre || !correo) {
        toast.error('Nombre y correo son obligatorios.')
        setLoading(false)
        return
      }

      try {
        if (editingId) {
          await updateDoc(doc(db, USERS_COLLECTION, editingId), {
            username: nombre,
            email: correo,
            rol: tipo,
          })
          toast.success('Usuario actualizado exitosamente')
        } else {
          if (!password) {
            toast.error('Contraseña es obligatoria para nuevos usuarios.')
            setLoading(false)
            return
          }

          const response = await fetch(
            `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${import.meta.env.VITE_FIREBASE_API_KEY}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: correo,
                password,
                returnSecureToken: false,
              }),
            },
          )

          const result = await response.json()
          if (!response.ok) {
            throw new Error(result?.error?.message ?? 'No se pudo crear el usuario.')
          }

          await addDoc(collection(db, USERS_COLLECTION), {
            email: correo,
            username: nombre,
            rol: tipo,
          })

          toast.success('Usuario creado exitosamente')
        }
        resetForm()
        setModalOpen(false)
        await cargarUsuarios()

        resetForm()
        await cargarUsuarios()
      } catch (error) {
        toast.error(getErrorMessage(error))
      } finally {
        setLoading(false)
      }
    },
    [editingId, nombre, correo, tipo, password, cargarUsuarios],
  )

  const eliminarUsuario = useCallback(
    async (usuario: Usuario) => {
      if (!usuario.id) return
      setLoading(true)
      try {
        await deleteDoc(doc(db, USERS_COLLECTION, usuario.id))
        toast.success(`Usuario "${usuario.username}" eliminado`)
        await cargarUsuarios()
      } catch (error) {
        toast.error(getErrorMessage(error))
      } finally {
        setLoading(false)
      }
    },
    [cargarUsuarios],
  )

  return {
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
    resetForm,
  }
}
