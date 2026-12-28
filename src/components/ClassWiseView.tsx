import { useState } from 'react'
import { classLabel } from '../data/mockData'
import { absentTeacherIds, applyCellUpdates, setQuotas, type CellUpdate } from '../state/versionOps'
import type { Subject, TimetableVersion } from '../types'
import { ClassSelector } from './ClassSelector'
import { ConstraintsWorkspace } from './ConstraintsWorkspace'
import { SubjectManager } from './SubjectManager'
import { TimetableGrid } from './TimetableGrid'

interface ClassWiseViewProps {
  version: TimetableVersion
  selectedClassId: string
  onSelectClass: (classId: string) => void
  onUpdateVersion: (updater: (version: TimetableVersion) => TimetableVersion) => void
  onAddSubject: (subject: Subject) => void
  onUpdateSubject: (subjectId: string, patch: Partial<Subject>) => void
  showConstraints: boolean
}

export function ClassWiseView({
  version,
  selectedClassId,
  onSelectClass,
  onUpdateVersion,
  onAddSubject,
  onUpdateSubject,
  showConstraints,
}: ClassWiseViewProps) {
  const [addingSubject, setAddingSubject] = useState(false)
  const quotas = version.subjectsByClass[selectedClassId] ?? []

  return (
    <div className="workspace">
      <aside className="panel panel-sidebar">
        <div className="panel-header">
          <span>Class Setup</span>
        </div>
        <div className="panel-body">
          <section className="section-block">
            <div className="section-header">Class &amp; Class Teacher Name</div>
            <div className="section-content">
              <ClassSelector
                classId={selectedClassId}
                version={version}
                onChange={onSelectClass}
              />
            </div>
          </section>

          <section className="section-block">
            <div className="section-header">
              <span>Subjects</span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setAddingSubject(true)}
              >
                + Add Subject
              </button>
            </div>
            <div className="section-content flush">
              <SubjectManager
                quotas={quotas}
                adding={addingSubject}
                setAdding={setAddingSubject}
                onChangeQuotas={(next) =>
                  onUpdateVersion((v) => setQuotas(v, selectedClassId, next))
                }
                onAddSubject={onAddSubject}
                onUpdateSubject={onUpdateSubject}
              />
            </div>
          </section>
        </div>
      </aside>

      <TimetableGrid
        title={`${classLabel(selectedClassId)} · Class Timetable`}
        grid={version.grids[selectedClassId] ?? {}}
        editable
        absentTeacherIds={absentTeacherIds(version)}
        onChangeCells={(updates: CellUpdate[]) =>
          onUpdateVersion((v) => applyCellUpdates(v, selectedClassId, updates))
        }
      />

      {showConstraints && (
        <ConstraintsWorkspace
          version={version}
          contextLabel={classLabel(selectedClassId)}
          contextEntity={{ type: 'Class', id: selectedClassId }}
          onUpdateVersion={onUpdateVersion}
        />
      )}
    </div>
  )
}
