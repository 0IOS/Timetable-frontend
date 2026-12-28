import { useState, type FormEvent } from 'react'
import { TEACHERS } from '../data/mockData'
import { useCatalog } from '../state/CatalogContext'
import type { Subject, SubjectQuota } from '../types'
import { FormActions, IconButton, SelectField, TextInput } from './ui/Controls'

interface SubjectManagerProps {
  quotas: SubjectQuota[]
  adding: boolean
  setAdding: (value: boolean) => void
  onChangeQuotas: (quotas: SubjectQuota[]) => void
  onAddSubject: (subject: Subject) => void
  onUpdateSubject: (subjectId: string, patch: Partial<Subject>) => void
}

const CUSTOM_OPTION = '__custom__'
const CUSTOM_SUBJECT_COLORS = [
  'var(--lavender)',
  'var(--sage)',
  'var(--yellow)',
  'var(--rose)',
  'var(--cyan)',
  'var(--accent)',
]

export function SubjectManager({
  quotas,
  adding,
  setAdding,
  onChangeQuotas,
  onAddSubject,
  onUpdateSubject,
}: SubjectManagerProps) {
  const { subjects, getSubject } = useCatalog()
  const [editingId, setEditingId] = useState<string | null>(null)

  const [newChoice, setNewChoice] = useState('')
  const [newName, setNewName] = useState('')
  const [newTeacher, setNewTeacher] = useState(TEACHERS[0].id)
  const [newQuota, setNewQuota] = useState(4)

  const [editName, setEditName] = useState('')
  const [editTeacher, setEditTeacher] = useState('')

  const assignedIds = new Set(quotas.map((q) => q.subjectId))
  const availableSubjects = subjects.filter((s) => !assignedIds.has(s.id))
  const totalQuota = quotas.reduce((sum, q) => sum + (Number(q.quota) || 0), 0)

  function handleAdd(event: FormEvent) {
    event.preventDefault()
    let subjectId = newChoice

    if (newChoice === CUSTOM_OPTION) {
      const name = newName.trim()
      if (!name) return
      subjectId = `custom-${Date.now()}`
      onAddSubject({
        id: subjectId,
        name,
        code: name.slice(0, 4).toUpperCase(),
        color: CUSTOM_SUBJECT_COLORS[subjects.length % CUSTOM_SUBJECT_COLORS.length],
        teacherId: newTeacher,
      })
    } else if (!subjectId) {
      return
    }

    onChangeQuotas([...quotas, { subjectId, quota: Math.max(0, Number(newQuota) || 0) }])
    setAdding(false)
    setNewChoice('')
    setNewName('')
    setNewQuota(4)
  }

  function startEdit(quota: SubjectQuota) {
    const subject = getSubject(quota.subjectId)
    setEditingId(quota.subjectId)
    setEditName(subject?.name ?? '')
    setEditTeacher(subject?.teacherId ?? TEACHERS[0].id)
  }

  function handleEdit(event: FormEvent, subjectId: string) {
    event.preventDefault()
    const original = getSubject(subjectId)
    const name = editName.trim()
    if (name && original && name !== original.name) {
      // Renaming a subject creates a custom catalog entry so other views stay consistent
      const newId = `custom-${Date.now()}`
      onAddSubject({
        ...original,
        id: newId,
        name,
        code: name.slice(0, 4).toUpperCase(),
        teacherId: editTeacher,
      })
      onChangeQuotas(
        quotas.map((q) =>
          q.subjectId === subjectId
            ? { subjectId: newId, quota: q.quota }
            : q,
        ),
      )
    } else if (original && editTeacher !== original.teacherId) {
      onUpdateSubject(subjectId, { teacherId: editTeacher })
    }
    setEditingId(null)
  }

  function handleQuotaChange(subjectId: string, raw: string) {
    const value = Math.min(30, Math.max(0, Number(raw) || 0))
    onChangeQuotas(quotas.map((q) => (q.subjectId === subjectId ? { ...q, quota: value } : q)))
  }

  return (
    <div>
      {adding && (
        <form className="inline-form" onSubmit={handleAdd}>
          <SelectField
            label="Subject"
            className="select-sm"
            value={newChoice}
            onChange={(e) => setNewChoice(e.target.value)}
          >
            <option value="">Select subject…</option>
            {availableSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
            <option value={CUSTOM_OPTION}>+ New custom subject</option>
          </SelectField>
          {newChoice === CUSTOM_OPTION && (
            <>
              <TextInput
                label="Subject name"
                className="input-sm"
                value={newName}
                placeholder="e.g. Environmental Studies"
                onChange={(e) => setNewName(e.target.value)}
              />
              <SelectField
                label="Default teacher"
                className="select-sm"
                value={newTeacher}
                onChange={(e) => setNewTeacher(e.target.value)}
              >
                {TEACHERS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </SelectField>
            </>
          )}
          <div className="inline-row">
            <label className="field-label" style={{ margin: 0, alignSelf: 'center' }}>
              Quota / Week
            </label>
            <input
              type="number"
              className="input input-sm input-number"
              min={0}
              max={30}
              value={newQuota}
              onChange={(e) => setNewQuota(Number(e.target.value))}
            />
          </div>
          <FormActions onCancel={() => setAdding(false)} submitLabel="Add" />
        </form>
      )}

      <table className="data-table">
        <colgroup>
          <col />
          <col className="col-num" />
          <col className="col-actions" />
        </colgroup>
        <thead>
          <tr>
            <th>Subject Name</th>
            <th>Quota / Week</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {quotas.map((quota) => {
            const subject = getSubject(quota.subjectId)
            if (editingId === quota.subjectId) {
              return (
                <tr key={quota.subjectId}>
                  <td colSpan={3} style={{ padding: 0 }}>
                    <form className="inline-form" style={{ border: 'none' }} onSubmit={(e) => handleEdit(e, quota.subjectId)}>
                      <input
                        className="input input-sm"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        aria-label="Subject name"
                      />
                      <select
                        className="select select-sm"
                        value={editTeacher}
                        onChange={(e) => setEditTeacher(e.target.value)}
                        aria-label="Default teacher"
                      >
                        {TEACHERS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                      <FormActions onCancel={() => setEditingId(null)} submitLabel="Update" />
                    </form>
                  </td>
                </tr>
              )
            }
            return (
              <tr key={quota.subjectId}>
                <td title={subject?.name}>
                  <span
                    style={{
                      display: 'inline-block',
                      width: 7,
                      height: 7,
                      borderRadius: 2,
                      background: subject?.color ?? 'var(--text-dim)',
                      marginRight: 7,
                      verticalAlign: 'middle',
                    }}
                  />
                  {subject?.name ?? 'Unknown subject'}
                </td>
                <td>
                  <input
                    type="number"
                    className="input input-sm"
                    min={0}
                    max={30}
                    value={quota.quota}
                    aria-label={`Weekly quota for ${subject?.name ?? 'subject'}`}
                    onChange={(e) => handleQuotaChange(quota.subjectId, e.target.value)}
                    style={{ padding: '0 4px', textAlign: 'center' }}
                  />
                </td>
                <td>
                  <div className="row-actions">
                    <IconButton title="Edit subject" onClick={() => startEdit(quota)}>
                      ✎
                    </IconButton>
                    <IconButton
                      title="Remove subject"
                      danger
                      onClick={() =>
                        onChangeQuotas(quotas.filter((q) => q.subjectId !== quota.subjectId))
                      }
                    >
                      ×
                    </IconButton>
                  </div>
                </td>
              </tr>
            )
          })}
          {quotas.length === 0 && <tr><td colSpan={3} className="empty-hint">No subjects added yet.</td></tr>}
          <tr>
            <td style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Total / Week</td>
            <td style={{ color: 'var(--text)', fontWeight: 600, textAlign: 'center' }}>{totalQuota}</td>
            <td />
          </tr>
        </tbody>
      </table>
    </div>
  )
}
