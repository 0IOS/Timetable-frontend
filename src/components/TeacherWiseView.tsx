import { useState } from 'react'
import { classLabel, teacherById } from '../data/mockData'
import { absentTeacherIds, setTeacherClasses } from '../state/versionOps'
import type { TimetableGrid, TimetableVersion } from '../types'
import { ClassManager } from './ClassManager'
import { ConstraintsWorkspace } from './ConstraintsWorkspace'
import { TeacherSelector } from './TeacherSelector'
import { TimetableGrid as GridComponent } from './TimetableGrid'

interface TeacherWiseViewProps {
  version: TimetableVersion
  selectedTeacherId: string
  onSelectTeacher: (teacherId: string) => void
  onUpdateVersion: (updater: (version: TimetableVersion) => TimetableVersion) => void
  showConstraints: boolean
}

export function TeacherWiseView({
  version,
  selectedTeacherId,
  onSelectTeacher,
  onUpdateVersion,
  showConstraints,
}: TeacherWiseViewProps) {
  const [addingClass, setAddingClass] = useState(false)
  const assignedClassIds = version.teacherClasses[selectedTeacherId] ?? []

  // Derive the teacher's weekly assignments from class timetables
  const derivedGrid: TimetableGrid = {}
  assignedClassIds.forEach((classId) => {
    const classGrid = version.grids[classId] ?? {}
    Object.entries(classGrid).forEach(([key, cell]) => {
      if (cell.teacherId === selectedTeacherId && !derivedGrid[key]) {
        derivedGrid[key] = { ...cell, label: classLabel(classId) }
      }
    })
  })

  return (
    <div className="workspace">
      <aside className="panel panel-sidebar">
        <div className="panel-header">
          <span>Teacher Setup</span>
        </div>
        <div className="panel-body">
          <section className="section-block">
            <div className="section-header">Teacher Name</div>
            <div className="section-content">
              <TeacherSelector teacherId={selectedTeacherId} onChange={onSelectTeacher} />
            </div>
          </section>

          <section className="section-block">
            <div className="section-header">
              <span>Classes</span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setAddingClass(true)}
              >
                + Add
              </button>
            </div>
            <div className="section-content flush">
              <ClassManager
                assignedClassIds={assignedClassIds}
                adding={addingClass}
                setAdding={setAddingClass}
                onChange={(next) =>
                  onUpdateVersion((v) => setTeacherClasses(v, selectedTeacherId, next))
                }
              />
            </div>
          </section>
        </div>
      </aside>

      <GridComponent
        title={`${teacherById(selectedTeacherId)?.name ?? 'Teacher'} · Weekly Timetable`}
        grid={derivedGrid}
        editable={false}
        absentTeacherIds={absentTeacherIds(version)}
      />

      {showConstraints && (
        <ConstraintsWorkspace
          version={version}
          contextLabel={teacherById(selectedTeacherId)?.shortName ?? ''}
          contextEntity={{ type: 'Teacher Name', id: selectedTeacherId }}
          onUpdateVersion={onUpdateVersion}
        />
      )}
    </div>
  )
}
