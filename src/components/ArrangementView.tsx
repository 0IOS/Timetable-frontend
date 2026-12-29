import { useMemo, useState } from 'react'
import { CLASSES, PERIODS, TEACHERS, classLabel } from '../data/mockData'
import { absentTeacherIds, applyCellUpdates, setAbsentTeachers } from '../state/versionOps'
import { DAYS, cellKey, type TimetableVersion } from '../types'
import { useCatalog } from '../state/CatalogContext'
import { AbsentTeacherManager } from './AbsentTeacherManager'
import { ConstraintsWorkspace } from './ConstraintsWorkspace'
import { MasterTimetableGrid } from './MasterTimetableGrid'

interface ArrangementViewProps {
  version: TimetableVersion
  onUpdateVersion: (updater: (version: TimetableVersion) => TimetableVersion) => void
  showConstraints: boolean
}

export function ArrangementView({
  version,
  onUpdateVersion,
  showConstraints,
}: ArrangementViewProps) {
  const { getSubject, getTeacher } = useCatalog()
  const [addingAbsent, setAddingAbsent] = useState(false)
  const [selectedAbsenceId, setSelectedAbsenceId] = useState<string>('')
  const [replacements, setReplacements] = useState<Record<string, string>>({})

  const absences = version.absentTeachers
  const effectiveAbsenceId = absences.some((a) => a.id === selectedAbsenceId)
    ? selectedAbsenceId
    : (absences[0]?.id ?? '')
  const selectedAbsence = absences.find((a) => a.id === effectiveAbsenceId)
  const selectedAbsentTeacherId = selectedAbsence?.teacherId ?? ''

  const rows = useMemo(
    () =>
      CLASSES.map((cls) => ({
        classId: cls.id,
        label: classLabel(cls.id),
        sublabel: getTeacher(version.classTeachers[cls.id])?.name
          ? `Class teacher: ${getTeacher(version.classTeachers[cls.id])?.name}`
          : undefined,
        grid: version.grids[cls.id] ?? {},
      })),
    [version.grids, version.classTeachers, getTeacher],
  )

  const affected = useMemo(() => {
    if (!selectedAbsentTeacherId) return []
    const items: Array<{
      classId: string
      classLabel: string
      day: string
      periodId: string
      periodLabel: string
      key: string
      subject: string
      teacher: string
    }> = []
    CLASSES.forEach((cls) => {
      const grid = version.grids[cls.id] ?? {}
      DAYS.forEach((day) => {
        PERIODS.filter((p) => p.kind === 'period').forEach((period) => {
          const key = cellKey(period.id, day)
          const cell = grid[key]
          if (cell?.teacherId === selectedAbsentTeacherId) {
            items.push({
              classId: cls.id,
              classLabel: classLabel(cls.id),
              day,
              periodId: period.id,
              periodLabel: period.label,
              key,
              subject: getSubject(cell.subjectId)?.name ?? cell.text ?? '—',
              teacher: getTeacher(cell.teacherId)?.name ?? 'Unknown',
            })
          }
        })
      })
    })
    return items
  }, [selectedAbsentTeacherId, version.grids, getSubject, getTeacher])

  // Detect teacher clashes across all classes for the same day/period.
  const conflicts = useMemo(() => {
    const bySlot: Record<string, Array<{ classId: string; label: string; teacherId: string }>> = {}
    CLASSES.forEach((cls) => {
      const grid = version.grids[cls.id] ?? {}
      DAYS.forEach((day) => {
        PERIODS.filter((p) => p.kind === 'period').forEach((period) => {
          const cell = grid[cellKey(period.id, day)]
          if (!cell?.teacherId) return
          const slot = `${day}|${period.id}`
          ;(bySlot[slot] ??= []).push({ classId: cls.id, label: classLabel(cls.id), teacherId: cell.teacherId })
        })
      })
    })
    const result = new Map<string, string>()
    CLASSES.forEach((cls) => {
      const grid = version.grids[cls.id] ?? {}
      DAYS.forEach((day) => {
        PERIODS.filter((p) => p.kind === 'period').forEach((period) => {
          const cell = grid[cellKey(period.id, day)]
          if (!cell?.teacherId) return
          const clashes = (bySlot[`${day}|${period.id}`] ?? []).filter((e) => e.teacherId === cell.teacherId)
          if (clashes.length > 1) {
            const teacherName = getTeacher(cell.teacherId)?.name ?? cell.teacherId
            const classes = clashes.map((e) => e.label).join(', ')
            result.set(`${cls.id}|${cellKey(period.id, day)}`, `${teacherName} is double-booked across ${classes} on ${day} · Period ${period.label}`)
          }
        })
      })
    })
    return result
  }, [version.grids, getTeacher])

  const temporaryKeys = new Set(Object.keys(replacements))

  function replaceTeacher(classId: string, key: string, teacherId: string | undefined, originalTeacherId: string) {
    const current = version.grids[classId]?.[key]
    onUpdateVersion((v) => applyCellUpdates(v, classId, [{ key, cell: current ? { ...current, teacherId } : current }]))
    setReplacements((prev) => {
      const next = { ...prev }
      const mapKey = `${classId}|${key}`
      if (teacherId && teacherId !== originalTeacherId) next[mapKey] = originalTeacherId
      else delete next[mapKey]
      return next
    })
  }

  return (
    <div className="workspace">
      <aside className="panel panel-left-arrangement">
        <div className="panel-header">
          <span>Arrangement</span>
        </div>
        <div className="panel-body">
          <section className="section-block">
            <div className="section-header">
              <span>Absent Teachers</span>
              <button type="button" className="btn btn-sm" onClick={() => setAddingAbsent(true)}>+ Add</button>
            </div>
            <div className="section-content flush">
              <AbsentTeacherManager
                items={version.absentTeachers}
                adding={addingAbsent}
                setAdding={setAddingAbsent}
                onChange={(items) => onUpdateVersion((v) => setAbsentTeachers(v, items))}
              />
            </div>
          </section>

          <section className="section-block">
            <div className="section-header">Affected Assignments</div>
            <div className="section-content">
              {!absences.length ? (
                <div className="empty-hint">No absent teachers. Mark a teacher absent to see affected periods across all classes.</div>
              ) : (
                <>
                  <div className="field" style={{ marginBottom: 8 }}>
                    <label className="field-label">Absent teacher</label>
                    <select className="select select-sm" value={effectiveAbsenceId} onChange={(e) => setSelectedAbsenceId(e.target.value)}>
                      {absences.map((a) => {
                        const t = getTeacher(a.teacherId)
                        return <option key={a.id} value={a.id}>{t?.name ?? a.teacherId}{a.reason ? ` — ${a.reason}` : ''}</option>
                      })}
                    </select>
                  </div>
                  <div className="affected-summary">
                    <strong>{getTeacher(selectedAbsentTeacherId)?.name ?? 'Teacher'}</strong>
                    <span className="affected-summary-meta">{affected.length} affected period{affected.length === 1 ? '' : 's'} across all classes</span>
                  </div>
                  {affected.length === 0 ? (
                    <div className="empty-hint" style={{ padding: '8px 0' }}>No timetable assignments found for this teacher.</div>
                  ) : (
                    <ul className="affected-list">
                      {affected.map((item) => {
                        const currentTeacherId = version.grids[item.classId]?.[item.key]?.teacherId
                        const originalId = replacements[`${item.classId}|${item.key}`]
                        const isTemporary = Boolean(originalId && currentTeacherId && currentTeacherId !== selectedAbsentTeacherId)
                        return (
                          <li key={`${item.classId}-${item.key}`} className="affected-item">
                            <div className="affected-item-header">
                              <div className="affected-slot">
                                <strong>{item.classLabel}</strong> · {item.day} · Period {item.periodLabel}
                                <div className="affected-detail">{item.subject} · {item.teacher}</div>
                              </div>
                              {isTemporary && (
                                <button type="button" className="btn btn-sm" onClick={() => replaceTeacher(item.classId, item.key, originalId, originalId)}>
                                  Restore
                                </button>
                              )}
                            </div>
                            {isTemporary && (
                              <div className="affected-replacement">
                                Temporary: {getTeacher(currentTeacherId)?.name ?? currentTeacherId} for {getTeacher(originalId)?.name ?? originalId}
                              </div>
                            )}
                            <div className="affected-replacement">
                              <label className="field-label" style={{ marginBottom: 4 }}>Replacement teacher</label>
                              <select
                                className="select select-sm"
                                value={currentTeacherId ?? ''}
                                onChange={(e) => replaceTeacher(item.classId, item.key, e.target.value || undefined, selectedAbsentTeacherId)}
                              >
                                <option value="">(Unassigned)</option>
                                {TEACHERS.map((t) => (
                                  <option key={t.id} value={t.id} disabled={t.id === selectedAbsentTeacherId}>
                                    {t.name}{t.id === selectedAbsentTeacherId ? ' (absent)' : ''}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      </aside>

      <MasterTimetableGrid
        title="Master Arrangement Timetable — All Classes"
        rows={rows}
        editable
        absentTeacherIds={absentTeacherIds(version)}
        conflicts={conflicts}
        temporaryKeys={temporaryKeys}
        onChangeCell={(classId, key, cell) => onUpdateVersion((v) => applyCellUpdates(v, classId, [{ key, cell }]))}
      />

      {showConstraints && (
        <ConstraintsWorkspace
          version={version}
          contextLabel="Whole school"
          onUpdateVersion={onUpdateVersion}
        />
      )}
    </div>
  )
}

