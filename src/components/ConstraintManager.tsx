import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { CLASSES, TEACHERS, classLabel } from '../data/mockData'
import { useCatalog } from '../state/CatalogContext'
import type { ConstraintEntityType, ConstraintItem, SpecificConstraint } from '../types'
import type { ConstraintContext } from './ConstraintsWorkspace'
import { FormActions, IconButton, SelectField } from './ui/Controls'

const ENTITY_TYPES: ConstraintEntityType[] = ['Teacher Name', 'Class', 'Subject']

interface ConstraintManagerProps {
  commonConstraints: ConstraintItem[]
  specificConstraints: SpecificConstraint[]
  contextEntity?: ConstraintContext
  onChangeCommon: (items: ConstraintItem[]) => void
  onChangeSpecific: (items: SpecificConstraint[]) => void
}

export function ConstraintManager({
  commonConstraints,
  specificConstraints,
  contextEntity,
  onChangeCommon,
  onChangeSpecific,
}: ConstraintManagerProps) {
  const { subjects } = useCatalog()
  const [addingCommon, setAddingCommon] = useState(false)
  const [commonDraft, setCommonDraft] = useState('')
  const [editingCommonId, setEditingCommonId] = useState<string | null>(null)
  const [commonEditDraft, setCommonEditDraft] = useState('')

  const [entityType, setEntityType] = useState<ConstraintEntityType>(
    contextEntity?.type ?? 'Teacher Name',
  )
  const [entityId, setEntityId] = useState(contextEntity?.id ?? TEACHERS[0].id)
  const [addingSpecific, setAddingSpecific] = useState(false)
  const [specificDraft, setSpecificDraft] = useState('')
  const [editingSpecificId, setEditingSpecificId] = useState<string | null>(null)
  const [specificEditDraft, setSpecificEditDraft] = useState('')

  useEffect(() => {
    if (!contextEntity) return
    setEntityType(contextEntity.type)
    setEntityId(contextEntity.id)
    setAddingSpecific(false)
    setEditingSpecificId(null)
  }, [contextEntity])

  const entityOptions = useMemo(() => {
    if (entityType === 'Teacher Name') {
      return TEACHERS.map((t) => ({ id: t.id, label: t.name }))
    }
    if (entityType === 'Class') {
      return CLASSES.map((c) => ({ id: c.id, label: classLabel(c.id) }))
    }
    return subjects.map((s) => ({ id: s.id, label: s.name }))
  }, [entityType, subjects])

  const activeEntityLabel = entityOptions.find((o) => o.id === entityId)?.label ?? ''

  function handleEntityTypeChange(type: ConstraintEntityType) {
    setEntityType(type)
    const first =
      type === 'Teacher Name'
        ? TEACHERS[0].id
        : type === 'Class'
          ? CLASSES[0].id
          : subjects[0]?.id ?? ''
    setEntityId(first)
    setAddingSpecific(false)
    setEditingSpecificId(null)
  }

  function handleAddCommon(event: FormEvent) {
    event.preventDefault()
    if (!commonDraft.trim()) return
    onChangeCommon([
      ...commonConstraints,
      { id: `cc-${Date.now()}`, text: commonDraft.trim() },
    ])
    setCommonDraft('')
    setAddingCommon(false)
  }

  function handleAddSpecific(event: FormEvent) {
    event.preventDefault()
    if (!specificDraft.trim()) return
    onChangeSpecific([
      ...specificConstraints,
      { id: `sc-${Date.now()}`, entityType, entityId, text: specificDraft.trim() },
    ])
    setSpecificDraft('')
    setAddingSpecific(false)
  }

  const visibleSpecific = specificConstraints.filter(
    (c) => c.entityType === entityType && c.entityId === entityId,
  )

  return (
    <div className="constraints-sections">
      {/* Common Constraints */}
      <section className="constraint-section">
        <div className="constraint-section-header">
          <span>Common Constraints</span>
          <button type="button" className="btn btn-sm" onClick={() => setAddingCommon((v) => !v)}>
            + Add
          </button>
        </div>
        <div className="constraint-section-body">
          {addingCommon && (
            <form className="constraint-edit-form" onSubmit={handleAddCommon}>
              <textarea
                className="textarea-sm"
                placeholder="Describe a timetable-wide constraint…"
                value={commonDraft}
                autoFocus
                onChange={(e) => setCommonDraft(e.target.value)}
              />
              <FormActions onCancel={() => setAddingCommon(false)} submitLabel="Add" />
            </form>
          )}
          <ul className="constraint-list">
            {commonConstraints.map((item) => (
              <li key={item.id} className="constraint-row">
                <span className="constraint-bullet" />
                {editingCommonId === item.id ? (
                  <form
                    className="constraint-edit-form"
                    style={{ flex: 1, margin: 0 }}
                    onSubmit={(e) => {
                      e.preventDefault()
                      onChangeCommon(
                        commonConstraints.map((c) =>
                          c.id === item.id ? { ...c, text: commonEditDraft.trim() || c.text } : c,
                        ),
                      )
                      setEditingCommonId(null)
                    }}
                  >
                    <textarea
                      className="textarea-sm"
                      value={commonEditDraft}
                      autoFocus
                      onChange={(e) => setCommonEditDraft(e.target.value)}
                    />
                    <FormActions onCancel={() => setEditingCommonId(null)} />
                  </form>
                ) : (
                  <>
                    <span className="constraint-text">{item.text}</span>
                    <div className="row-actions">
                      <IconButton
                        title="Edit constraint"
                        onClick={() => {
                          setEditingCommonId(item.id)
                          setCommonEditDraft(item.text)
                        }}
                      >
                        ✎
                      </IconButton>
                      <IconButton
                        title="Remove constraint"
                        danger
                        onClick={() =>
                          onChangeCommon(commonConstraints.filter((c) => c.id !== item.id))
                        }
                      >
                        ×
                      </IconButton>
                    </div>
                  </>
                )}
              </li>
            ))}
            {commonConstraints.length === 0 && (
              <li className="empty-hint">No common constraints.</li>
            )}
          </ul>
        </div>
      </section>

      {/* Specific Constraints */}
      <section className="constraint-section">
        <div className="constraint-section-header">
          <span>Specific Constraints</span>
          <button type="button" className="btn btn-sm" onClick={() => setAddingSpecific((v) => !v)}>
            + Add
          </button>
        </div>
        <div className="constraint-filters">
          <SelectField
            label="Constraint Category"
            className="select-sm"
            value={entityType}
            onChange={(e) => handleEntityTypeChange(e.target.value as ConstraintEntityType)}
          >
            {ENTITY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </SelectField>
          <SelectField
            label={entityType}
            className="select-sm"
            value={entityId}
            onChange={(e) => {
              setEntityId(e.target.value)
              setAddingSpecific(false)
              setEditingSpecificId(null)
            }}
          >
            {entityOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </SelectField>
        </div>
        <div className="constraint-section-body">
          {addingSpecific && (
            <form className="constraint-edit-form" onSubmit={handleAddSpecific}>
              <textarea
                className="textarea-sm"
                placeholder={`Constraint for ${activeEntityLabel}…`}
                value={specificDraft}
                autoFocus
                onChange={(e) => setSpecificDraft(e.target.value)}
              />
              <FormActions onCancel={() => setAddingSpecific(false)} submitLabel="Add" />
            </form>
          )}
          <ul className="constraint-list">
            {visibleSpecific.map((item) => (
              <li key={item.id} className="constraint-row">
                <span className="constraint-bullet" />
                {editingSpecificId === item.id ? (
                  <form
                    className="constraint-edit-form"
                    style={{ flex: 1, margin: 0 }}
                    onSubmit={(e) => {
                      e.preventDefault()
                      onChangeSpecific(
                        specificConstraints.map((c) =>
                          c.id === item.id ? { ...c, text: specificEditDraft.trim() || c.text } : c,
                        ),
                      )
                      setEditingSpecificId(null)
                    }}
                  >
                    <textarea
                      className="textarea-sm"
                      value={specificEditDraft}
                      autoFocus
                      onChange={(e) => setSpecificEditDraft(e.target.value)}
                    />
                    <FormActions onCancel={() => setEditingSpecificId(null)} />
                  </form>
                ) : (
                  <>
                    <span className="constraint-text">{item.text}</span>
                    <div className="row-actions">
                      <IconButton
                        title="Edit constraint"
                        onClick={() => {
                          setEditingSpecificId(item.id)
                          setSpecificEditDraft(item.text)
                        }}
                      >
                        ✎
                      </IconButton>
                      <IconButton
                        title="Remove constraint"
                        danger
                        onClick={() =>
                          onChangeSpecific(specificConstraints.filter((c) => c.id !== item.id))
                        }
                      >
                        ×
                      </IconButton>
                    </div>
                  </>
                )}
              </li>
            ))}
            {visibleSpecific.length === 0 && (
              <li className="empty-hint">No constraints for {activeEntityLabel}.</li>
            )}
          </ul>
        </div>
      </section>
    </div>
  )
}
