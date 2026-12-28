import { useState, type FormEvent } from 'react'
import { CLASSES, classLabel } from '../data/mockData'
import { FormActions, IconButton } from './ui/Controls'

interface ClassManagerProps {
  assignedClassIds: string[]
  adding: boolean
  setAdding: (value: boolean) => void
  onChange: (classIds: string[]) => void
}

export function ClassManager({ assignedClassIds, adding, setAdding, onChange }: ClassManagerProps) {
  const [selected, setSelected] = useState('')
  const available = CLASSES.filter((c) => !assignedClassIds.includes(c.id))

  function handleAdd(event: FormEvent) {
    event.preventDefault()
    if (!selected) return
    onChange([...assignedClassIds, selected])
    setSelected('')
    setAdding(false)
  }

  return (
    <div>
      {adding && (
        <form className="inline-form" onSubmit={handleAdd}>
          <select
            className="select select-sm"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            aria-label="Class to assign"
          >
            <option value="">Select class…</option>
            {available.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {classLabel(cls.id)}
              </option>
            ))}
          </select>
          <FormActions onCancel={() => setAdding(false)} submitLabel="Add" />
        </form>
      )}
      <table className="data-table">
        <colgroup>
          <col />
          <col />
          <col className="col-actions" />
        </colgroup>
        <thead>
          <tr>
            <th>Class</th>
            <th>Section</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {assignedClassIds.map((classId) => {
            const cls = CLASSES.find((c) => c.id === classId)
            if (!cls) return null
            return (
              <tr key={classId}>
                <td>{cls.grade}</td>
                <td>{cls.section}</td>
                <td>
                  <div className="row-actions">
                    <IconButton
                      title="Remove class assignment"
                      danger
                      onClick={() => onChange(assignedClassIds.filter((id) => id !== classId))}
                    >
                      ×
                    </IconButton>
                  </div>
                </td>
              </tr>
            )
          })}
          {assignedClassIds.length === 0 && (
            <tr>
              <td colSpan={3} className="empty-hint">No classes assigned.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
