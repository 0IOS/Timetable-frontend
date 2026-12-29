import { useMemo } from 'react'
import {
  ARRANGEMENT_DATE,
  ARRANGEMENT_WEEKDAY,
  PERIOD_COLUMNS,
  getDailyArrangement,
} from '../data/arrangementMock'
import type { TimetableVersion } from '../types'

interface ArrangementViewProps {
  version: TimetableVersion
}

const ROW_LABELS = ['1', '2', '3', '4']

export function ArrangementView({ version }: ArrangementViewProps) {
  const arrangement = useMemo(() => getDailyArrangement(version), [version])

  return (
    <div className="workspace arrangement-workspace">
      <aside className="panel panel-left-arrangement arrangement-side">
        <div className="panel-header">
          <span>Absent Teachers</span>
          <span className="arrangement-side-date">{ARRANGEMENT_WEEKDAY}, {ARRANGEMENT_DATE}</span>
        </div>
        <div className="panel-body">
          <section className="section-block">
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

      <div className="grid-shell arrangement-grid-shell">
        <div className="grid-topbar arrangement-grid-topbar">
          <div className="arrangement-sheet-heading">
            <span className="arrangement-weekday-badge">{ARRANGEMENT_WEEKDAY}</span>
            <div>
              <div className="arrangement-sheet-title">Daily Substitute Arrangement Sheet</div>
              <div className="arrangement-sheet-date">{ARRANGEMENT_DATE}</div>
            </div>
          </div>
          <span className="grid-hint">
            One unified sheet for the day · Filled cells show replacement teacher and class / section
          </span>
        </div>

        <div className="grid-scroll arrangement-grid-scroll">
          <table className="tt-table arrangement-register">
            <colgroup>
              <col style={{ width: 56 }} />
              {PERIOD_COLUMNS.map((period) => (
                <col key={period.id} />
              ))}
            </colgroup>
            <thead>
              <tr>
                <th className="tt-corner" scope="col">Sr.</th>
                {PERIOD_COLUMNS.map((period) => (
                  <th className="tt-day-header arrangement-period-head" key={period.id} scope="col">
                    <div className="arrangement-period-name">Period {period.label}</div>
                    <div className="arrangement-period-time">{period.start} – {period.end}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROW_LABELS.map((rowLabel, rowIndex) => (
                <tr key={rowLabel}>
                  <th className="tt-period-header arrangement-row-head" scope="row">
                    <div className="tt-period-num">{rowLabel}</div>
                  </th>
                  {PERIOD_COLUMNS.map((period, colIndex) => {
                    const entry = arrangement.rows[rowIndex]?.[colIndex] ?? null
                    return (
                      <td
                        key={period.id}
                        className={`tt-cell arrangement-cell ${entry ? 'is-filled has-arrangement' : 'is-empty-slot'}`}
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
