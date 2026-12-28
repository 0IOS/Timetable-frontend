import { CLASSES, classLabel, teacherById } from '../data/mockData'
import type { TimetableVersion } from '../types'
import { SelectField } from './ui/Controls'

interface ClassSelectorProps {
  label?: string
  classId: string
  classTeacherId?: string
  version?: TimetableVersion
  onChange: (classId: string) => void
}

export function ClassSelector({
  label = 'Class & Section',
  classId,
  classTeacherId,
  version,
  onChange,
}: ClassSelectorProps) {
  const teacher = teacherById(classTeacherId ?? version?.classTeachers[classId])

  return (
    <div>
      <SelectField label={label} value={classId} onChange={(e) => onChange(e.target.value)}>
        {CLASSES.map((cls) => (
          <option key={cls.id} value={cls.id}>
            {classLabel(cls.id)}
          </option>
        ))}
      </SelectField>
      {(classTeacherId || version) && (
        <div className="info-line">
          <span className="info-label">Class Teacher</span>
          <span className="info-value">{teacher?.name ?? 'Not assigned'}</span>
        </div>
      )}
    </div>
  )
}
