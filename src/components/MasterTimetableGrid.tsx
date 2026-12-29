import { useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { DAYS, cellKey, type CellAssignment, type TimetableGrid } from '../types'
import { PERIODS, TEACHERS } from '../data/mockData'
import { useCatalog } from '../state/CatalogContext'
import { useClickOutside } from '../hooks/useClickOutside'
import { TimetableCell } from './TimetableCell'

interface MasterRow {
  classId: string
  label: string
  sublabel?: string
  grid: TimetableGrid
}

interface EditorState {
  classId: string
  periodId: string
  day: (typeof DAYS)[number]
  address: string
  top: number
  left: number
}

interface Props {
  title: string
  rows: MasterRow[]
  editable?: boolean
  absentTeacherIds?: Set<string>
  conflicts?: Map<string, string>
  temporaryKeys?: Set<string>
  onChangeCell?: (classId: string, key: string, cell: CellAssignment | undefined) => void
}

export function MasterTimetableGrid({ title, rows, editable = true, absentTeacherIds, conflicts, temporaryKeys, onChangeCell }: Props) {
  const { subjects, getSubject, getTeacher } = useCatalog()
  const [editor, setEditor] = useState<EditorState | null>(null)
  const editorRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  useClickOutside(editorRef, () => setEditor(null), Boolean(editor))

  function openEditor(
    classId: string,
    periodId: string,
    day: (typeof DAYS)[number],
    address: string,
    element: HTMLElement | null,
  ) {
    if (!editable || !onChangeCell) return
    const rect = element?.getBoundingClientRect()
    const width = 260
    const estimatedHeight = 240
    const left = rect ? Math.min(Math.max(8, rect.left), window.innerWidth - width - 8) : 20
    let top = rect ? rect.bottom + 4 : 100
    if (rect && top + estimatedHeight > window.innerHeight) top = Math.max(8, rect.top - estimatedHeight - 4)
    setEditor({ classId, periodId, day, address, top, left })
  }

  function commit(cell: CellAssignment | undefined) {
    if (!editor || !onChangeCell) return
    onChangeCell(editor.classId, cellKey(editor.periodId, editor.day), cell)
  }

  const editingRow = editor ? rows.find((r) => r.classId === editor.classId) : undefined
  const editingCell = editor && editingRow ? editingRow.grid[cellKey(editor.periodId, editor.day)] : undefined

  return (
    <div className="grid-shell">
      <div className="grid-topbar">
        <span style={{ color: 'var(--text)', fontWeight: 600 }}>{title}</span>
        <span className="grid-hint">
          Master school timetable · grouped by class and section · {editable ? 'click a cell to edit or assign a replacement' : 'read-only'}
        </span>
      </div>
      <div className="grid-scroll" ref={scrollRef} tabIndex={0} onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => { if (e.key === 'Escape') setEditor(null) }}>
        <table className="tt-table tt-master">
          <colgroup>
            <col style={{ width: 150 }} />
            <col style={{ width: 112 }} />
            {DAYS.map((day) => (
              <col key={day} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th className="tt-corner" scope="col">Class / Section</th>
              <th className="tt-corner" scope="col">Period / Time</th>
              {DAYS.map((day) => (
                <th className="tt-day-header" key={day} scope="col">{day}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const periodRows = PERIODS
              return periodRows.map((period, pIndex) => {
                const isBreak = period.kind === 'break'
                return (
                  <tr key={`${row.classId}-${period.id}`} className={pIndex === 0 ? 'tt-master-class-start' : ''}>
                    {pIndex === 0 && (
                      <th className="tt-master-class-cell" scope="rowgroup" rowSpan={periodRows.length}>
                        <div className="tt-master-class-label">{row.label}</div>
                        {row.sublabel && <div className="tt-master-class-sub">{row.sublabel}</div>}
                      </th>
                    )}
                    <th className={`tt-period-header ${isBreak ? 'is-break tt-break-period' : ''}`} scope="row" style={isBreak ? { height: 28 } : undefined}>
                      <div className="tt-period-num">
                        {isBreak ? period.label : `Period ${period.label}`}
                        {isBreak && <span style={{ color: 'var(--text-dim)', fontWeight: 400 }}> {period.start}</span>}
                      </div>
                      {!isBreak && <div className="tt-period-time">{period.start} – {period.end}</div>}
                    </th>
                    {isBreak ? (
                      <td className="tt-break-cell" colSpan={DAYS.length}>{period.label} · {period.start} – {period.end}</td>
                    ) : (
                      DAYS.map((day, colIndex) => {
                        const key = cellKey(period.id, day)
                        const cell = row.grid[key]
                        const subject = getSubject(cell?.subjectId)
                        const teacher = getTeacher(cell?.teacherId)
                        const secondary = teacher ? `${teacher.shortName}${cell?.label ? ` · ${cell.label}` : ''}` : cell?.label
                        const warning = cell?.teacherId && absentTeacherIds?.has(cell.teacherId)
                          ? `${teacher?.name ?? 'Teacher'} is absent — assign a replacement`
                          : undefined
                        const address = `${row.classId}-${period.id}-${colIndex}`
                        const masterKey = `${row.classId}|${key}`
                        return (
                          <TimetableCell
                            key={day}
                            address={address}
                            cell={cell}
                            subjectName={subject?.name}
                            subjectColor={subject?.color}
                            secondary={secondary}
                            selected={editor?.classId === row.classId && editor?.periodId === period.id && editor?.day === day}
                            inRange={false}
                            alt={pIndex % 2 === 1}
                            warning={warning}
                            conflict={conflicts?.get(masterKey)}
                            temporary={temporaryKeys?.has(masterKey)}
                            onSelect={(e: MouseEvent<HTMLTableCellElement>) => {
                              scrollRef.current?.focus({ preventScroll: true })
                              openEditor(row.classId, period.id, day, address, e.currentTarget)
                            }}
                            onDoubleClick={(e: MouseEvent<HTMLTableCellElement>) => openEditor(row.classId, period.id, day, address, e.currentTarget)}
                            onOpenEditor={(e: MouseEvent<HTMLButtonElement>) => {
                              e.stopPropagation()
                              openEditor(row.classId, period.id, day, address, (e.currentTarget as HTMLElement).closest('td'))
                            }}
                          />
                        )
                      })
                    )}
                  </tr>
                )
              })
            })}
          </tbody>
        </table>
      </div>

      {editor && editable && (
        <div
          className="cell-editor-popover"
          ref={editorRef}
          style={{ top: editor.top, left: editor.left }}
          onKeyDown={(e) => { if (e.key === 'Escape') setEditor(null) }}
        >
          <div className="cell-editor-title">
            <span>{rows.find((r) => r.classId === editor.classId)?.label} · {editor.day} · {PERIODS.find((p) => p.id === editor.periodId)?.label}</span>
            <button type="button" className="btn-icon" title="Close" onClick={() => setEditor(null)}>×</button>
          </div>
          <div className="cell-editor-field">
            <label className="field-label">Subject</label>
            <select
              className="select select-sm"
              value={editingCell?.subjectId ?? ''}
              onChange={(e) => {
                const subjectId = e.target.value || undefined
                const subject = subjects.find((s) => s.id === subjectId)
                commit(subjectId ? { subjectId, teacherId: subject?.teacherId } : undefined)
              }}
            >
              <option value="">(Empty)</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="cell-editor-field">
            <label className="field-label">Teacher</label>
            <select
              className="select select-sm"
              value={editingCell?.teacherId ?? ''}
              onChange={(e) => {
                const teacherId = e.target.value || undefined
                commit({ ...(editingCell ?? {}), teacherId })
              }}
            >
              <option value="">(Unassigned)</option>
              {TEACHERS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div className="cell-editor-footer">
            <button type="button" className="btn btn-sm" onClick={() => commit(undefined)}>Clear cell</button>
            <div className="cell-editor-footer-right">
              <button type="button" className="btn btn-sm btn-primary" onClick={() => setEditor(null)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
