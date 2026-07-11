import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'

export const parseFecha = (value: unknown): Date | null => {
    if (value instanceof Date) return value
    if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: unknown }).toDate === 'function') {
        return (value as { toDate: () => Date }).toDate()
    }
    if (typeof value === 'string' || typeof value === 'number') {
        const parsed = new Date(value)
        return Number.isNaN(parsed.getTime()) ? null : parsed
    }
    return null
}

interface RegistroExcel {
    placa: string
    litros?: number
    comunidad?: string
}

export async function exportarExcel(registros: RegistroExcel[], nombreHoja: string, nombreArchivo: string) {
    const workbook = new ExcelJS.Workbook()
    const sheet = workbook.addWorksheet(nombreHoja)

    sheet.columns = [
        { header: 'Num', key: 'num', width: 6 },
        { header: 'Placas', key: 'placa', width: 15 },
        { header: 'Vehículos', key: 'vehiculos', width: 12 },
        { header: 'Litros', key: 'litros', width: 10 },
        { header: 'Comunidad', key: 'comunidad', width: 20 },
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
    headerRow.eachCell((cell) => { cell.border = borderStyle })

    let totalLitros = 0
    registros.forEach((registro, i) => {
        const litros = registro.litros ?? 0
        totalLitros += litros
        const row = sheet.addRow({
            num: i + 1,
            placa: registro.placa,
            vehiculos: 1,
            litros,
            comunidad: registro.comunidad ?? 'La Horqueta',
        })
        row.eachCell((cell) => { cell.border = borderStyle })
    })

    const totalRow = sheet.addRow({
        num: '',
        placa: '',
        vehiculos: registros.length,
        litros: totalLitros,
        comunidad: '',
    })
    totalRow.font = { bold: true }
    totalRow.eachCell((cell) => { cell.border = borderStyle })

    sheet.columns.forEach((column) => {
        column.alignment = { vertical: 'middle', horizontal: 'center' }
    })

    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    saveAs(blob, nombreArchivo)
}