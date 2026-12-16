import type { TipoVehiculo, VehiculoSenso } from '../types'

export const DEFAULT_COMUNIDAD = 'La Horqueta'

export const TIPOS_VEHICULO: { value: TipoVehiculo; label: string }[] = [
  { value: 'carro', label: 'Carro' },
  { value: 'moto', label: 'Moto' },
  { value: 'lancha', label: 'Lancha' },
]

export function normalizePlaca(placa: string): string {
  return placa.trim().toUpperCase()
}

export function normalizeComunidad(comunidad: string): string {
  const trimmed = comunidad.trim()
  return trimmed || DEFAULT_COMUNIDAD
}

export function validateVehiculoSenso(
  placa: string,
  tipoVehiculo: TipoVehiculo,
): string | null {
  if (!normalizePlaca(placa)) {
    return 'La placa es obligatoria.'
  }
  if (!tipoVehiculo) {
    return 'El tipo de vehículo es obligatorio.'
  }
  return null
}

export function hasDuplicatePlaca(
  vehiculos: VehiculoSenso[],
  placa: string,
  excludeId?: string | null,
): boolean {
  const normalized = normalizePlaca(placa)
  return vehiculos.some(
    (v) => normalizePlaca(v.placa) === normalized && v.id !== excludeId,
  )
}

export function filterVehiculosSenso(
  vehiculos: VehiculoSenso[],
  search: string,
): VehiculoSenso[] {
  const term = search.trim().toUpperCase()
  if (!term) return vehiculos

  return vehiculos.filter(
    (v) =>
      v.placa.toUpperCase().includes(term) ||
      v.tipoVehiculo.toUpperCase().includes(term) ||
      v.comunidad.toUpperCase().includes(term),
  )
}
