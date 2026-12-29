import { useMemo, useState } from 'react'
import {
  ARRANGEMENT_DATE,
  ARRANGEMENT_WEEKDAY,
  PERIOD_COLUMNS,
  getDailyArrangement,
} from '../data/arrangementMock'
import type { ArrangementColumn } from '../App'
import type { TimetableVersion } from '../types'
import { ConstraintsWorkspace } from './ConstraintsWorkspace'

interface ArrangementViewProps {
  version: TimetableVersion
  onUpdateVersion: (updater: (version: TimetableVersion) => TimetableVersion) => void
  showConstraints: boolean
  columns: ArrangementColumn[]
  onColumnsChange: (columns: ArrangementColumn[]) => void
}

const ROW_LABELS = ['1', '2', '3', '4']

export function ArrangementView({
  version,
  onUpdateVersion,
  showConstraints,
  columns,
  onColumnsChange,
}: ArrangementViewProps) {
  const arrangement = useMemo(() => getDailyArrangement(version), [version])
  const [editingColumnId, setEditingColumnId] = useState<string | null>(null)

  function addColumn() {
    const nextNumber = columns.length + 1
    onColumnsChange([
      ...columns,
      { id: `arr-col-${Date.now()}`, label: `Extra ${nextNumber}` },
    ])
  }

  function renameColumn(id: string, label: string) {
    onColumnsChange(columns.map((column) => (column.id === id ? { ...column, label } : column)))
  }

  function removeColumn(id: string) {
    onColumnsChange(columns.filter((column) => column.id !== id))
    if (editingColumnId === id) setEditingColumnId(null)
  }

  return (
    <div className="workspace">
      <aside className="panel panel-left-arrangement arrangement-side">
        <div className="panel-header">
          <span>Absent Teachers</span>
          <span className="panel-header-context">{ARRANGEMENT_WEEKDAY}</span>
        </div>
        <div className="panel-body">
          <section className="section-block">
            <div className="section-header">Date</div>
            <div className="section-content">
              <div className="arrangement-date-line">{ARRANGEMENT_DATE}</div>
              <div className="arrangement-date-note">Substitute arrangements for this day only</div>
            </div>
          </section>

          <section className="section-block">
            <div className="section-header">
              <span>Absent Teacher List</span>
            </div>
            <div className="section-content flush">
              <table className="data-table arrangement-absent-table">
                <thead>
                  <tr>
                    <th>Teacher</th>
                    <th>Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {arrangement.absentTeachers.map((teacher) => (
                    <tr key={teacher.id}>
                      <td className="arrangement-absent-name">{teacher.name}</td>
                      <td>{teacher.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="section-block">
            <div className="section-header">Register Summary</div>
            <div className="section-content">
              <div className="arrangement-summary-list">
                <div className="arrangement-summary-row">
                  <span className="arrangement-summary-key">Absent teachers</span>
                  <span className="arrangement-summary-val">{arrangement.absentTeachers.length}</span>
                </div>
                <div className="arrangement-summary-row">
                  <span className="arrangement-summary-key">Substitute assignments</span>
                  <span className="arrangement-summary-val">{arrangement.filledCount}</span>
                </div>
                <div className="arrangement-summary-row">
                  <span className="arrangement-summary-key">Periods covered</span>
                  <span className="arrangement-summary-val">{arrangement.periodsCovered}</span>
                </div>
              </div>
              <p className="arrangement-footnote">
                Only periods with a substitute are filled. Regular class timetables are not shown here.
              </p>
            </div>
          </section>
        </div>
      </aside>

      <div className="grid-shell">
        <div className="grid-topbar arrangement-grid-topbar">
          <div className="arrangement-sheet-heading">
            <span>Daily Arrangement</span>
            <span className="grid-name-box">{ARRANGEMENT_WEEKDAY}</span>
            <span className="arrangement-sheet-date">{ARRANGEMENT_DATE}</span>
          </div>
          <button type="button" className="btn btn-sm" onClick={addColumn} title="Add an extra arrangement column">
            + Add Column
          </button>
        </div>

        <div className="grid-scroll">
          <table className="tt-table arrangement-register">
            <colgroup>
              <col className="arrangement-col-sno" />
              {PERIOD_COLUMNS.map((period) => (
                <col key={period.id} />
              ))}
              {columns.map((column) => (
                <col key={column.id} className="arrangement-col-extra" />
              ))}
            </colgroup>
            <thead>
              <tr>
                <th className="tt-corner arrangement-sno-head" scope="col">S. No.</th>
                {PERIOD_COLUMNS.map((period) => (
                  <th className="tt-day-header arrangement-period-head" key={period.id} scope="col">
                    <div className="arrangement-period-name">Period {period.label}</div>
                    <div className="arrangement-period-time">{period.start} – {period.end}</div>
                  </th>
                ))}
                {columns.map((column) => (
                  <th className="tt-day-header arrangement-period-head arrangement-extra-head" key={column.id} scope="col">
                    <div className="arrangement-extra-head-inner">
                      {editingColumnId === column.id ? (
                        <input
                          className="input input-sm arrangement-column-input"
                          value={column.label}
                          autoFocus
                          onChange={(e) => renameColumn(column.id, e.target.value)}
                          onBlur={() => setEditingColumnId(null)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === 'Escape') setEditingColumnId(null)
                          }}
                          aria-label="Column heading"
                        />
                      ) : (
                        <button
                          type="button"
                          className="arrangement-column-label"
                          onClick={() => setEditingColumnId(column.id)}
                          title="Click to edit column heading"
                        >
                          {column.label || 'Column'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="icon-btn arrangement-column-remove"
                        title="Remove column"
                        onClick={() => removeColumn(column.id)}
                        aria-label={`Remove ${column.label || 'column'}`}
                      >
                        ×
                      </button>
                    </div>
                    <div className="arrangement-period-time">Optional</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROW_LABELS.map((rowLabel, rowIndex) => (
                <tr key={rowLabel}>
                  <th className="tt-period-header arrangement-sno-cell" scope="row">
                    <span className="arrangement-sno-value">{rowLabel}</span>
                  </th>
                  {PERIOD_COLUMNS.map((period, colIndex) => {
                    const entry = arrangement.rows[rowIndex]?.[colIndex] ?? null
                    return (
                      <td
                        key={period.id}
                        className={`tt-cell arrangement-cell ${entry ? 'has-arrangement' : ''}`.trim()}
                      >
                        {entry && (
                          <div className="arrangement-cell-content">
                            <span className="arrangement-teacher">{entry.teacher}</span>
                            <span className="arrangement-class">{entry.classSection}</span>
                          </div>
                        )}
                      </td>
                    )
                  })}
                  {columns.map((column) => (
                    <td key={column.id} className="tt-cell arrangement-cell arrangement-extra-cell" />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showConstraints && (
        <ConstraintsWorkspace
          version={version}
          contextLabel="Arrangement"
          onUpdateVersion={onUpdateVersion}
        />
      )}
    </div>
  )
}
