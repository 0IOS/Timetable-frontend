import { useState, type FormEvent } from 'react'
import { TEACHERS, teacherById } from '../data/mockData'
import type { AbsentTeacher } from '../types'
import { FormActions, IconButton } from './ui/Controls'

interface AbsentTeacherManagerProps {
  items: AbsentTeacher[]
  adding: boolean
  setAdding: (value: boolean) => void
  onChange: (items: AbsentTeacher[]) => void
}

export function AbsentTeacherManager({
  items,
  adding,
  setAdding,
  onChange,
}: AbsentTeacherManagerProps) {
  const [teacherId, setTeacherId] = useState('')
  const [reason, setReason] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editReason, setEditReason] = useState('')

  const usedIds = new Set(items.map((item) => item.teacherId))

  function handleAdd(event: FormEvent) {
    event.preventDefault()
    if (!teacherId) return
    onChange([...items, { id: `a-${Date.now()}`, teacherId, reason: reason.trim() || 'Absent' }])
    setTeacherId('')
    setReason('')
    setAdding(false)
  }

  return (
    <div>
      {adding && (
        <form className="inline-form" onSubmit={handleAdd}>
          <select
            className="select select-sm"
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
            aria-label="Absent teacher"
          >
            <option value="">Select teacher…</option>
            {TEACHERS.filter((t) => !usedIds.has(t.id)).map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <input
            className="input input-sm"
            placeholder="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            aria-label="Reason"
          />
          <FormActions onCancel={() => setAdding(false)} submitLabel="Add" />
        </form>
      )}
      <table className="data-table">
        <colgroup>
          <col style={{ width: '52%' }} />
          <col />
          <col className="col-actions" />
        </colgroup>
        <thead>
          <tr>
            <th>Teacher Name</th>
            <th>Reason</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td title={teacherById(item.teacherId)?.name}>{teacherById(item.teacherId)?.shortName ?? 'Unknown'}</td>
              <td>
                {editingId === item.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      onChange(
                        items.map((a) =>
                          a.id === item.id ? { ...a, reason: editReason.trim() || 'Absent' } : a,
                        ),
                      )
                      setEditingId(null)
                    }}
                  >
                    <input
                      className="input input-sm"
                      value={editReason}
                      autoFocus
                      onChange={(e) => setEditReason(e.target.value)}
                      onBlur={() => {
                        onChange(
                          items.map((a) =>
                            a.id === item.id ? { ...a, reason: editReason.trim() || 'Absent' } : a,
                          ),
                        )
                        setEditingId(null)
                      }}
                      aria-label="Edit reason"
                    />
                  </form>
                ) : (
                  <span
                    title="Click to edit reason"
                    style={{ cursor: 'text', color: 'var(--text-muted)' }}
                    onClick={() => {
                      setEditingId(item.id)
                      setEditReason(item.reason)
                    }}
                  >
                    {item.reason}
                  </span>
                )}
              </td>
              <td>
                <div className="row-actions">
                  <IconButton
                    title="Remove absent teacher"
                    danger
                    onClick={() => onChange(items.filter((a) => a.id !== item.id))}
                  >
                    ×
                  </IconButton>
                </div>
              </td>
            </tr>
          ))}
          {items.length === 0 && (
            <tr>
              <td colSpan={3} className="empty-hint">No absent teachers recorded.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
