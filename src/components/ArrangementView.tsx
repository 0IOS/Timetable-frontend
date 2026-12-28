import { useState } from 'react'
import { classLabel } from '../data/mockData'
import { absentTeacherIds, applyCellUpdates, setAbsentTeachers, type CellUpdate } from '../state/versionOps'
import type { TimetableVersion } from '../types'
import { AbsentTeacherManager } from './AbsentTeacherManager'
import { ClassSelector } from './ClassSelector'
import { ConstraintsWorkspace } from './ConstraintsWorkspace'
import { TimetableGrid } from './TimetableGrid'

interface ArrangementViewProps {
  version: TimetableVersion
  selectedClassId: string
  onSelectClass: (classId: string) => void
  onUpdateVersion: (updater: (version: TimetableVersion) => TimetableVersion) => void
  showConstraints: boolean
}

export function ArrangementView({
  version,
  selectedClassId,
  onSelectClass,
  onUpdateVersion,
  showConstraints,
}: ArrangementViewProps) {
  const [addingAbsent, setAddingAbsent] = useState(false)

  return (
    <div className="workspace">
      {/* A. Left panel */}
      <aside className="panel panel-left-arrangement">
        <div className="panel-header">
          <span>Arrangement</span>
        </div>
        <div className="panel-body">
          <section className="section-block">
            <div className="section-header">Class</div>
            <div className="section-content">
              <ClassSelector label="Select Class" classId={selectedClassId} onChange={onSelectClass} />
            </div>
          </section>

          <section className="section-block">
            <div className="section-header">
              <span>Absent Teachers</span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setAddingAbsent(true)}
              >
                + Add
              </button>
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
        </div>
      </aside>

      {/* B. Central panel */}
      <TimetableGrid
        title="Arrangement Time Table"
        grid={version.grids[selectedClassId] ?? {}}
        editable
        absentTeacherIds={absentTeacherIds(version)}
        onChangeCells={(updates: CellUpdate[]) =>
          onUpdateVersion((v) => applyCellUpdates(v, selectedClassId, updates))
        }
      />

      {/* C. Right panel (collapsible via toolbar toggle) */}
      {showConstraints && (
        <ConstraintsWorkspace
          version={version}
          contextLabel={classLabel(selectedClassId)}
          onUpdateVersion={onUpdateVersion}
        />
      )}
    </div>
  )
}
