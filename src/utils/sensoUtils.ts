import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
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

export async function exportarSensoExcel(vehiculos: VehiculoSenso[]) {
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet('Senso de Vehículos')

  sheet.columns = [
    { header: 'Num', key: 'num', width: 6 },
    { header: 'Placa', key: 'placa', width: 15 },
    { header: 'Tipo de vehículo', key: 'tipoVehiculo', width: 18 },
    { header: 'Comunidad', key: 'comunidad', width: 22 },
  ]

  const borderStyle: Partial<ExcelJS.Borders> = {
    top: { style: 'thin' },
    left: { style: 'thin' },
    bottom: { style: 'thin' },
    right: { style: 'thin' },
  }

  const headerRow = sheet.getRow(1)
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0D6EFD' } }
  headerRow.eachCell((cell) => {
    cell.border = borderStyle
  })

  vehiculos.forEach((v, i) => {
    const row = sheet.addRow({
      num: i + 1,
      placa: v.placa,
      tipoVehiculo: v.tipoVehiculo,
      comunidad: v.comunidad || DEFAULT_COMUNIDAD,
    })
    row.eachCell((cell) => {
      cell.border = borderStyle
    })
  })

  sheet.columns.forEach((column) => {
    column.alignment = { vertical: 'middle', horizontal: 'center' }
  })

  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  saveAs(blob, `senso-vehiculos-${new Date().toISOString().slice(0, 10)}.xlsx`)
}

function normalizeTipoVehiculo(value: unknown): TipoVehiculo {
  const raw = String(value ?? '').trim().toLowerCase()
  if (raw === 'moto' || raw === 'carro' || raw === 'lancha') {
    return raw
  }
  return 'carro'
}

export function isValidExcelFile(file: File): boolean {
  const name = file.name.toLowerCase()
  return name.endsWith('.xlsx') || name.endsWith('.xls')
}

export async function parseSensoExcel(
  file: File,
): Promise<Omit<VehiculoSenso, 'id'>[]> {
  if (!isValidExcelFile(file)) {
    throw new Error('Formato de archivo no válido. Solo se permiten archivos .xlsx o .xls.')
  }

  const workbook = new ExcelJS.Workbook()
  const buffer = await file.arrayBuffer()
  await workbook.xlsx.load(buffer)

  const sheet = workbook.worksheets[0]
  if (!sheet || sheet.rowCount < 2) {
    throw new Error('El archivo Excel está vacío o no contiene registros.')
  }

  const headerRow = sheet.getRow(1)
  let placaCol = -1
  let tipoCol = -1
  let comunidadCol = -1

  headerRow.eachCell((cell, colNumber) => {
    const text = String(cell.value ?? '').trim().toLowerCase()
    if (text.includes('placa')) placaCol = colNumber
    else if (text.includes('tipo')) tipoCol = colNumber
    else if (text.includes('comunidad')) comunidadCol = colNumber
  })

  if (placaCol === -1) {
    throw new Error(
      'El archivo Excel no tiene el formato correcto. Debe incluir la columna "Placa" en la primera fila.',
    )
  }

  const seen = new Set<string>()
  const result: Omit<VehiculoSenso, 'id'>[] = []

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return

    const placa = normalizePlaca(String(row.getCell(placaCol).value ?? ''))
    if (!placa || seen.has(placa)) return

    seen.add(placa)
    result.push({
      placa,
      tipoVehiculo:
        tipoCol !== -1 ? normalizeTipoVehiculo(row.getCell(tipoCol).value) : 'carro',
      comunidad:
        comunidadCol !== -1
          ? normalizeComunidad(String(row.getCell(comunidadCol).value ?? ''))
          : DEFAULT_COMUNIDAD,
    })
  })

  return result
}

export function getNuevosVehiculosParaImportar(
  existentes: VehiculoSenso[],
  importados: Omit<VehiculoSenso, 'id'>[],
): Omit<VehiculoSenso, 'id'>[] {
  const placasExistentes = new Set(
    existentes.map((v) => normalizePlaca(v.placa)),
  )
  return importados.filter((v) => !placasExistentes.has(normalizePlaca(v.placa)))
}
