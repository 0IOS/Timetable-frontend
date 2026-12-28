import { useRef, useState, type ClipboardEvent, type KeyboardEvent, type MouseEvent } from 'react'
import { DAYS, cellKey, type CellAssignment, type TimetableGrid } from '../types'
import { PERIODS, TEACHERS } from '../data/mockData'
import { useCatalog } from '../state/CatalogContext'
import { useClickOutside } from '../hooks/useClickOutside'
import { TimetableCell } from './TimetableCell'

interface GridPosition {
  row: number
  col: number
}

interface EditorState extends GridPosition {
  top: number
  left: number
}

interface TimetableGridProps {
  title: string
  grid: TimetableGrid
  editable?: boolean
  absentTeacherIds?: Set<string>
  secondaryText?: (cell: CellAssignment) => string | undefined
  onChangeCells?: (updates: Array<{ key: string; cell: CellAssignment | undefined }>) => void
}

const COLUMN_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

function nextPeriodRow(row: number, delta: number): number {
  let next = row + delta
  while (next >= 0 && next < PERIODS.length && PERIODS[next].kind === 'break') {
    next += delta
  }
  return Math.max(0, Math.min(PERIODS.length - 1, next))
}

export function TimetableGrid({
  title,
  grid,
  editable = true,
  absentTeacherIds,
  secondaryText,
  onChangeCells,
}: TimetableGridProps) {
  const { subjects, getSubject, getTeacher } = useCatalog()
  const [selection, setSelection] = useState<GridPosition | null>(null)
  const [anchor, setAnchor] = useState<GridPosition | null>(null)
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [internalClipboard, setInternalClipboard] = useState('')
  const editorRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useClickOutside(editorRef, () => setEditor(null), Boolean(editor))

  function commitCell(key: string, cell: CellAssignment | undefined) {
    onChangeCells?.([{ key, cell }])
  }

  function isInRange(row: number, col: number): boolean {
    if (!anchor || !selection) return false
    return (
      row >= Math.min(anchor.row, selection.row) &&
      row <= Math.max(anchor.row, selection.row) &&
      col >= Math.min(anchor.col, selection.col) &&
      col <= Math.max(anchor.col, selection.col)
    )
  }

  function selectCell(event: MouseEvent<HTMLTableCellElement>, row: number, col: number) {
    scrollRef.current?.focus({ preventScroll: true })
    setEditor(null)
    if (event.shiftKey && anchor) {
      setSelection({ row, col })
    } else {
      setAnchor({ row, col })
      setSelection({ row, col })
    }
  }

  function openEditor(row: number, col: number, element: HTMLElement | null) {
    if (!editable || !onChangeCells) return
    const rect = element?.getBoundingClientRect()
    const width = 246
    const estimatedHeight = 230
    const left = rect
      ? Math.min(Math.max(8, rect.left), window.innerWidth - width - 8)
      : 20
    let top = rect ? rect.bottom + 4 : 100
    if (rect && top + estimatedHeight > window.innerHeight) {
      top = Math.max(8, rect.top - estimatedHeight - 4)
    }
    setAnchor({ row, col })
    setSelection({ row, col })
    setEditor({ row, col, top, left })
  }

  function describePlain(cell?: CellAssignment): string {
    if (!cell) return ''
    const subject = getSubject(cell.subjectId)?.name
    const teacher = getTeacher(cell.teacherId)?.shortName
    return [subject, teacher].filter(Boolean).join(' / ') || cell.text || ''
  }

  function serializeSelection(): string {
    if (!anchor || !selection) return ''
    const lines: string[] = []
    for (let row = Math.min(anchor.row, selection.row); row <= Math.max(anchor.row, selection.row); row += 1) {
      if (PERIODS[row].kind === 'break') continue
      const cols: string[] = []
      for (let col = Math.min(anchor.col, selection.col); col <= Math.max(anchor.col, selection.col); col += 1) {
        cols.push(describePlain(grid[cellKey(PERIODS[row].id, DAYS[col])]))
      }
      lines.push(cols.join('\t'))
    }
    return lines.join('\n')
  }

  function parsePastedToken(token: string): CellAssignment | undefined {
    const trimmed = token.trim()
    if (!trimmed) return undefined
    const parts = trimmed.split('/').map((p) => p.trim())
    const subjectMatch = subjects.find(
      (s) => s.name.toLowerCase() === parts[0].toLowerCase() || s.code.toLowerCase() === parts[0].toLowerCase(),
    )
    if (subjectMatch) {
      const teacherMatch = parts[1]
        ? TEACHERS.find(
            (t) =>
              t.name.toLowerCase() === parts[1].toLowerCase() ||
              t.shortName.toLowerCase() === parts[1].toLowerCase(),
          )
        : undefined
      return {
        subjectId: subjectMatch.id,
        teacherId: teacherMatch?.id ?? subjectMatch.teacherId,
      }
    }
    const directTeacher = TEACHERS.find(
      (t) => t.name.toLowerCase() === trimmed.toLowerCase() || t.shortName.toLowerCase() === trimmed.toLowerCase(),
    )
    if (directTeacher) return { teacherId: directTeacher.id }
    return { text: trimmed }
  }

  function applyPaste(text: string) {
    if (!editable || !onChangeCells || !selection) return
    const rows = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n')
    const updates: Array<{ key: string; cell: CellAssignment | undefined }> = []
    let targetRow = selection.row
    rows.forEach((line) => {
      const tokens = line.split('\t')
      while (PERIODS[targetRow]?.kind === 'break') targetRow += 1
      if (targetRow >= PERIODS.length) return
      tokens.forEach((token, offset) => {
        const col = selection.col + offset
        if (col >= DAYS.length) return
        updates.push({
          key: cellKey(PERIODS[targetRow].id, DAYS[col]),
          cell: parsePastedToken(token),
        })
      })
      targetRow += 1
    })
    if (updates.length) onChangeCells(updates)
  }

  function clearSelection() {
    if (!editable || !onChangeCells || !anchor || !selection) return
    const updates: Array<{ key: string; cell: undefined }> = []
    for (let row = Math.min(anchor.row, selection.row); row <= Math.max(anchor.row, selection.row); row += 1) {
      if (PERIODS[row].kind === 'break') continue
      for (let col = Math.min(anchor.col, selection.col); col <= Math.max(anchor.col, selection.col); col += 1) {
        updates.push({ key: cellKey(PERIODS[row].id, DAYS[col]), cell: undefined })
      }
    }
    onChangeCells(updates)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (editor) {
      if (event.key === 'Escape') setEditor(null)
      return
    }
    if (!selection) return
    let target: GridPosition | null = null
    if (event.key === 'ArrowUp') target = { row: nextPeriodRow(selection.row, -1), col: selection.col }
    if (event.key === 'ArrowDown') target = { row: nextPeriodRow(selection.row, 1), col: selection.col }
    if (event.key === 'ArrowLeft') target = { row: selection.row, col: Math.max(0, selection.col - 1) }
    if (event.key === 'ArrowRight') target = { row: selection.row, col: Math.min(DAYS.length - 1, selection.col + 1) }

    if (target) {
      event.preventDefault()
      if (!event.shiftKey) setAnchor(target)
      setSelection(target)
      setEditor(null)
      return
    }
    if ((event.key === 'Enter' || event.key === 'F2') && editable) {
      event.preventDefault()
      const td = scrollRef.current?.querySelector<HTMLTableCellElement>(
        `[data-address="${addressOf(selection.row, selection.col)}"]`,
      ) ?? null
      openEditor(selection.row, selection.col, td)
      return
    }
    if ((event.key === 'Delete' || event.key === 'Backspace') && editable) {
      event.preventDefault()
      clearSelection()
    }
  }

  function handleCopy(event: ClipboardEvent<HTMLDivElement>) {
    const text = serializeSelection()
    if (!text) return
    event.preventDefault()
    event.clipboardData.setData('text/plain', text)
    setInternalClipboard(text)
  }

  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    if (!editable) return
    event.preventDefault()
    applyPaste(event.clipboardData.getData('text/plain') || internalClipboard)
  }

  function addressOf(row: number, col: number): string {
    return `${COLUMN_LETTERS[col]}${row + 1}`
  }

  const editingCell = editor ? grid[cellKey(PERIODS[editor.row].id, DAYS[editor.col])] : undefined
  const activeAddress = selection ? addressOf(selection.row, selection.col) : '—'

  return (
    <div className="grid-shell">
      <div className="grid-topbar">
        <span style={{ color: 'var(--text)', fontWeight: 600 }}>{title}</span>
        <span className="grid-name-box">{activeAddress}</span>
        <span className="grid-hint">
          {editable
            ? 'Double-click or press Enter to edit · Ctrl+C / Ctrl+V to copy & paste · Delete to clear'
            : 'Read-only view · assignments derived from class timetables'}
        </span>
      </div>
      <div
        className="grid-scroll"
        ref={scrollRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onCopy={handleCopy}
        onPaste={handlePaste}
        onScroll={() => setEditor(null)}
      >
        <table className="tt-table">
          <colgroup>
            <col style={{ width: 112 }} />
            {DAYS.map((day) => (
              <col key={day} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th className="tt-corner" scope="col">
                Period / Time
              </th>
              {DAYS.map((day) => (
                <th className="tt-day-header" key={day} scope="col">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERIODS.map((period, rowIndex) => {
              if (period.kind === 'break') {
                return (
                  <tr key={period.id}>
                    <th
                      className="tt-period-header is-break tt-break-period"
                      scope="row"
                      style={{ height: 28 }}
                    >
                      <div className="tt-period-num">
                        {period.label}{' '}
                        <span style={{ color: 'var(--text-dim)', fontWeight: 400 }}>
                          {period.start}
                        </span>
                      </div>
                    </th>
                    <td className="tt-break-cell" colSpan={DAYS.length}>
                      {period.label} · {period.start} – {period.end}
                    </td>
                  </tr>
                )
              }
              return (
                <tr key={period.id}>
                  <th className="tt-period-header" scope="row">
                    <div className="tt-period-num">Period {period.label}</div>
                    <div className="tt-period-time">
                      {period.start} – {period.end}
                    </div>
                  </th>
                  {DAYS.map((day, colIndex) => {
                    const key = cellKey(period.id, day)
                    const cell = grid[key]
                    const subject = getSubject(cell?.subjectId)
                    const secondary = cell?.subjectId
                      ? cell.label ?? secondaryText?.(cell) ?? getTeacher(cell?.teacherId)?.shortName
                      : secondaryText?.(cell)
                    const warning =
                      cell?.teacherId && absentTeacherIds?.has(cell.teacherId)
                        ? `Scheduling conflict: ${getTeacher(cell.teacherId)?.name ?? 'teacher'} is marked absent`
                        : undefined
                    return (
                      <TimetableCell
                        key={day}
                        address={addressOf(rowIndex, colIndex)}
                        cell={cell}
                        subjectName={subject?.name}
                        subjectColor={subject?.color}
                        secondary={secondary}
                        selected={Boolean(selection && selection.row === rowIndex && selection.col === colIndex)}
                        inRange={isInRange(rowIndex, colIndex)}
                        alt={rowIndex % 2 === 1}
                        warning={warning}
                        onSelect={(e) => selectCell(e, rowIndex, colIndex)}
                        onDoubleClick={(e) =>
                          openEditor(rowIndex, colIndex, e.currentTarget)
                        }
                        onOpenEditor={(e) =>
                          openEditor(rowIndex, colIndex, e.currentTarget.closest('td') ?? null)
                        }
                      />
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {editor && (
        <div
          className="cell-editor-popover"
          ref={editorRef}
          style={{ top: editor.top, left: editor.left }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setEditor(null)
          }}
        >
          <div className="cell-editor-title">
            <span>
              {DAYS[editor.col]} · Period {PERIODS[editor.row].label} ({addressOf(editor.row, editor.col)})
            </span>
            <button type="button" className="btn-icon" title="Close" onClick={() => setEditor(null)}>
              ×
            </button>
          </div>
          <div className="cell-editor-field">
            <label className="field-label">Subject</label>
            <select
              className="select select-sm"
              value={editingCell?.subjectId ?? ''}
              onChange={(e) => {
                const subjectId = e.target.value || undefined
                const subject = getSubject(subjectId)
                commitCell(cellKey(PERIODS[editor.row].id, DAYS[editor.col]), {
                  ...editingCell,
                  subjectId,
                  text: subjectId ? undefined : editingCell?.text,
                  teacherId: subject ? subject.teacherId : editingCell?.teacherId,
                })
              }}
            >
              <option value="">(Empty)</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="cell-editor-field">
            <label className="field-label">Teacher</label>
            <select
              className="select select-sm"
              value={editingCell?.teacherId ?? ''}
              onChange={(e) => {
                commitCell(cellKey(PERIODS[editor.row].id, DAYS[editor.col]), {
                  ...editingCell,
                  teacherId: e.target.value || undefined,
                })
              }}
            >
              <option value="">(Unassigned)</option>
              {TEACHERS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          {editingCell?.text && (
            <div className="cell-editor-field">
              <label className="field-label">Custom text</label>
              <input
                className="input input-sm"
                value={editingCell.text}
                onChange={(e) =>
                  commitCell(cellKey(PERIODS[editor.row].id, DAYS[editor.col]), {
                    ...editingCell,
                    text: e.target.value,
                  })
                }
              />
            </div>
          )}
          <div className="cell-editor-footer">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => commitCell(cellKey(PERIODS[editor.row].id, DAYS[editor.col]), undefined)}
            >
              Clear cell
            </button>
            <div className="cell-editor-footer-right">
              <button type="button" className="btn btn-sm btn-primary" onClick={() => setEditor(null)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
