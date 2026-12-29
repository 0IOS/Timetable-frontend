import { DAYS, cellKey, type Subject, type Teacher, type TimetableGrid } from '../types'
import { PERIODS, subjectById, teacherById } from '../data/mockData'

export interface ExportGrid {
  label: string
  sublabel?: string
  grid: TimetableGrid
}

export interface DailyRegisterExport {
  weekday: string
  date: string
  absentTeachers: Array<{ name: string; reason: string }>
  periods: Array<{ label: string; time: string }>
  /** rows[srNo][periodColumn]; null cells are exported blank. */
  rows: Array<Array<{ teacher: string; classSection: string } | null>>
}

export interface ExportSheet {
  /** Document title */
  title: string
  /** Standard timetables (one table per entry). Used by Class Wise / Teacher Wise. */
  grids?: ExportGrid[]
  /** One daily substitute-teacher register. Used by Arrangement. */
  daily?: DailyRegisterExport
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

function safeName(name: string): string {
  return name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'timetable'
}

function worksheetName(label: string, index: number): string {
  const cleaned = label.replace(/[\\/?*[\]:]/g, ' ').trim().slice(0, 31)
  return cleaned || `Sheet${index + 1}`
}

function describeCell(sheet: ExportSheet, grid: TimetableGrid, periodId: string, day: (typeof DAYS)[number]): string {
  const getSubject = sheet.getSubject ?? subjectById
  const getTeacher = sheet.getTeacher ?? teacherById
  const cell = grid[cellKey(periodId, day)]
  const subject = getSubject(cell?.subjectId)?.name ?? cell?.text ?? ''
  const teacher = cell?.label ?? getTeacher(cell?.teacherId)?.shortName ?? ''
  return [subject, teacher].filter(Boolean).join(' / ')
}

function buildStandardTable(sheet: ExportSheet, label: string, grid: TimetableGrid): string {
  const head = `<tr><th>Period</th><th>Time</th>${DAYS.map((day) => `<th>${escapeHtml(day)}</th>`).join('')}</tr>`
  const body = PERIODS.map((period) => {
    if (period.kind === 'break') {
      return `<tr class="break"><td>${escapeHtml(period.label)}</td><td>${escapeHtml(`${period.start} – ${period.end}`)}</td><td colspan="${DAYS.length}">${escapeHtml(period.label)}</td></tr>`
    }
    const cells = DAYS.map((day) => `<td>${escapeHtml(describeCell(sheet, grid, period.id, day))}</td>`).join('')
    return `<tr><td>${escapeHtml(period.label)}</td><td>${escapeHtml(`${period.start} – ${period.end}`)}</td>${cells}</tr>`
  }).join('')
  return `<h2>${escapeHtml(label)}</h2><table>${head}${body}</table>`
}

function buildDailyRegisterTable(daily: DailyRegisterExport): string {
  const absentRows = daily.absentTeachers
    .map(
      (teacher) =>
        `<tr><td>${escapeHtml(teacher.name)}</td><td>${escapeHtml(teacher.reason)}</td></tr>`,
    )
    .join('')
  const absentTable = `<h2>Absent Teachers — ${escapeHtml(daily.weekday)}, ${escapeHtml(daily.date)}</h2>
<table class="daily-absent"><tr><th>Teacher</th><th>Reason</th></tr>${absentRows}</table>`

  const head = `<tr><th>Sr.</th>${daily.periods
    .map(
      (period) =>
        `<th>Period ${escapeHtml(period.label)}<div class="daily-period-time">${escapeHtml(period.time)}</div></th>`,
    )
    .join('')}</tr>`
  const body = daily.rows
    .map((row, rowIndex) => {
      const cells = daily.periods
        .map((_period, colIndex) => {
          const entry = row[colIndex]
          if (!entry) return '<td></td>'
          return `<td class="rep-filled"><div class="rep-teacher">${escapeHtml(entry.teacher)}</div><div class="rep-class">${escapeHtml(entry.classSection)}</div></td>`
        })
        .join('')
      return `<tr><th class="daily-row-head">${rowIndex + 1}</th>${cells}</tr>`
    })
    .join('')
  return `${absentTable}<h2>Daily Substitute Arrangement Sheet</h2><table class="daily-register">${head}${body}</table>`
}

const PRINT_CSS = `
  body { font-family: Arial, sans-serif; color: #1f1f1f; margin: 20px; }
  h1 { font-size: 16px; margin: 0 0 14px; }
  h2 { font-size: 13px; margin: 18px 0 6px; page-break-after: avoid; }
  table { border-collapse: collapse; width: 100%; margin-bottom: 10px; font-size: 10px; page-break-inside: avoid; }
  th, td { border: 1px solid #9a9a9a; padding: 5px 6px; text-align: left; height: 28px; vertical-align: middle; }
  th { background: #e6e6e6; font-weight: 700; }
  tr.break td { background: #f0f0f0; font-size: 9px; letter-spacing: 0.1em; text-transform: uppercase; text-align: center; }
  tr.break td:first-child, tr.break td:nth-child(2) { text-align: left; letter-spacing: 0; text-transform: none; }
  .tt-page { page-break-after: always; }
  .tt-page:last-child { page-break-after: auto; }
  .daily-absent { width: 55%; }
  .daily-register th { text-align: center; }
  .daily-period-time { font-size: 9px; font-weight: 400; color: #555; margin-top: 2px; }
  .daily-row-head { width: 42px; background: #f2f2f2; }
  .daily-register td.rep-filled { text-align: center; }
  .rep-teacher { font-weight: 700; font-size: 11px; }
  .rep-class { font-size: 9px; color: #555; margin-top: 3px; }
  @media print { body { margin: 10mm; } }
`

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove?.()
  URL.revokeObjectURL(url)
}

/** Frontend-only Excel-compatible export (.xls). Multi-grid exports become one workbook with a worksheet per timetable. */
export function exportExcel(sheet: ExportSheet) {
  if (sheet.daily) {
    const name = escapeHtml(worksheetName('Daily Arrangement', 0))
    const worksheets = `<x:ExcelWorksheet><x:Name>${name}</x:Name><x:WorksheetOptions><x:Print><x:ValidPrinterInfo/></x:Print><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet>`
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${escapeHtml(sheet.title)}</title>
<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets>${worksheets}</x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
</head><body><h1>${escapeHtml(sheet.title)}</h1>${buildDailyRegisterTable(sheet.daily)}</body></html>`
    downloadFile(`timetable-${safeName(sheet.title)}.xls`, html, 'application/vnd.ms-excel')
    return
  }

  const grids = sheet.grids ?? []
  const worksheets = grids
    .map(({ label }, index) => {
      const name = escapeHtml(worksheetName(label, index))
      return `<x:ExcelWorksheet><x:Name>${name}</x:Name><x:WorksheetOptions><x:Print><x:ValidPrinterInfo/></x:Print><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet>`
    })
    .join('')

  const sheetsHtml = grids.map(({ label, grid }) => `<div>${buildStandardTable(sheet, label, grid)}</div>`).join('')
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${escapeHtml(sheet.title)}</title>
<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets>${worksheets}</x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
</head><body><h1>${escapeHtml(sheet.title)}</h1>${sheetsHtml}</body></html>`
  downloadFile(`timetable-${safeName(sheet.title)}.xls`, html, 'application/vnd.ms-excel')
}

/** Frontend-only PDF export via the browser's print-to-PDF dialog. */
export function exportPdf(sheet: ExportSheet) {
  const body = sheet.daily
    ? `<section class="tt-page">${buildDailyRegisterTable(sheet.daily)}</section>`
    : (sheet.grids ?? []).map(({ label, grid }) => `<section class="tt-page">${buildStandardTable(sheet, label, grid)}</section>`).join('')

  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(sheet.title)}</title><style>${PRINT_CSS}</style></head>
<body><h1>${escapeHtml(sheet.title)}</h1>${body}
<script>window.onload = function () { window.print(); }</script></body></html>`
  const win = window.open('', '_blank', 'width=1120,height=800')
  if (win) {
    win.document.open()
    win.document.write(html)
    win.document.close()
  } else {
    downloadFile(`timetable-${safeName(sheet.title)}-print.html`, html, 'text/html')
  }
}
