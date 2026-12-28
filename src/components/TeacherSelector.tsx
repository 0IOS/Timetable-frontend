import { TEACHERS, teacherById } from '../data/mockData'
import { SelectField } from './ui/Controls'

interface TeacherSelectorProps {
  teacherId: string
  onChange: (teacherId: string) => void
}

export function TeacherSelector({ teacherId, onChange }: TeacherSelectorProps) {
  const teacher = teacherById(teacherId)

  return (
    <div>
      <SelectField label="Teacher Name" value={teacherId} onChange={(e) => onChange(e.target.value)}>
        {TEACHERS.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </SelectField>
      {teacher && (
        <div className="info-line">
          <span className="info-label">Designation</span>
          <span className="info-value">{teacher.designation}</span>
        </div>
      )}
    </div>
  )
}
