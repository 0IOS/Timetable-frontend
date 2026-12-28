import { DAYS, cellKey, type Subject, type Teacher, type TimetableGrid } from '../types'
import { PERIODS, subjectById, teacherById } from '../data/mockData'

export interface ExportSheet {
  /** e.g. "6 - A" or "A. Sharma" */
  title: string
  /** Key is class label shown as a second line inside cells */
  grids: Array<{ label: string; grid: TimetableGrid }>
  getSubject?: (id?: string) => Subject | undefined
  getTeacher?: (id?: string) => Teacher | undefined
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildTableHtml(sheet: ExportSheet): string {
  const getSubject = sheet.getSubject ?? subjectById
  const getTeacher = sheet.getTeacher ?? teacherById
  const hasMultipleGrids = sheet.grids.length > 1
  return sheet.grids
    .map(({ label, grid }) => {
      const heading = hasMultipleGrids ? `<h2>${escapeHtml(label)}</h2>` : ''
      const head = `<tr><th>Period</th><th>Time</th>${DAYS.map(
        (day) => `<th>${escapeHtml(day)}</th>`,
      ).join('')}</tr>`
      const body = PERIODS.map((period) => {
        if (period.kind === 'break') {
          return `<tr class="break"><td>${escapeHtml(period.label)}</td><td>${escapeHtml(
            `${period.start} – ${period.end}`,
          )}</td><td colspan="${DAYS.length}">${escapeHtml(period.label)}</td></tr>`
        }
        const cells = DAYS.map((day) => {
          const cell = grid[cellKey(period.id, day)]
          const subject = getSubject(cell?.subjectId)?.name ?? cell?.text ?? ''
          const teacher = cell?.label ?? getTeacher(cell?.teacherId)?.shortName ?? ''
          const content = [subject, teacher].filter(Boolean).join(' / ')
          return `<td>${escapeHtml(content)}</td>`
        }).join('')
        return `<tr><td>${escapeHtml(period.label)}</td><td>${escapeHtml(
          `${period.start} – ${period.end}`,
        )}</td>${cells}</tr>`
      }).join('')
      return `${heading}<table>${head}${body}</table>`
    })
    .join('<br/>')
}

const PRINT_CSS = `
  body { font-family: Arial, sans-serif; color: #1f1f1f; margin: 20px; }
  h1 { font-size: 16px; margin: 0 0 14px; }
  h2 { font-size: 13px; margin: 16px 0 6px; }
  table { border-collapse: collapse; width: 100%; margin-bottom: 12px; font-size: 10px; }
  th, td { border: 1px solid #9a9a9a; padding: 6px; text-align: left; height: 34px; vertical-align: middle; }
  th { background: #e6e6e6; font-weight: 700; }
  tr.break td { background: #f0f0f0; font-size: 9px; letter-spacing: 0.1em; text-transform: uppercase; text-align: center; }
  tr.break td:first-child, tr.break td:nth-child(2) { text-align: left; letter-spacing: 0; text-transform: none; }
`

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

/** Frontend-only Excel-compatible spreadsheet export (.xls HTML table). */
export function exportExcel(sheet: ExportSheet) {
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${escapeHtml(sheet.title)}</title>
<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>
<x:Name>Timetable</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
</x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
</head><body><h1>${escapeHtml(sheet.title)}</h1>${buildTableHtml(sheet)}</body></html>`
  const safeName = sheet.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()
  downloadFile(`timetable-${safeName}.xls`, html, 'application/vnd.ms-excel')
}

/** Frontend-only PDF export via the browser's print-to-PDF dialog. */
export function exportPdf(sheet: ExportSheet) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(
    sheet.title,
  )}</title><style>${PRINT_CSS}</style></head>
<body><h1>${escapeHtml(sheet.title)}</h1>${buildTableHtml(sheet)}
<script>window.onload = function () { window.print(); }</script></body></html>`
  const win = window.open('', '_blank', 'width=1024,height=768')
  if (win) {
    win.document.open()
    win.document.write(html)
    win.document.close()
  } else {
    const safeName = sheet.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()
    downloadFile(`timetable-${safeName}-print.html`, html, 'text/html')
  }
}
