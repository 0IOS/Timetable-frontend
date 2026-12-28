import type { CSSProperties, MouseEvent } from 'react'
import type { CellAssignment } from '../types'

interface TimetableCellProps {
  address: string
  cell?: CellAssignment
  subjectName?: string
  subjectColor?: string
  secondary?: string
  selected: boolean
  inRange: boolean
  alt: boolean
  warning?: string
  onSelect: (event: MouseEvent<HTMLTableCellElement>) => void
  onDoubleClick: (event: MouseEvent<HTMLTableCellElement>) => void
  onOpenEditor: (event: MouseEvent<HTMLButtonElement>) => void
}

export function TimetableCell({
  address,
  cell,
  subjectName,
  subjectColor,
  secondary,
  selected,
  inRange,
  alt,
  warning,
  onSelect,
  onDoubleClick,
  onOpenEditor,
}: TimetableCellProps) {
  const filled = Boolean(cell?.subjectId || cell?.text)

  const classes = [
    'tt-cell',
    alt ? 'is-alt' : '',
    selected ? 'is-selected' : '',
    inRange && !selected ? 'is-in-range' : '',
    filled ? 'is-filled' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <td
      className={classes}
      data-address={address}
      style={subjectColor ? ({ '--subject-color': subjectColor } as CSSProperties) : undefined}
      onClick={onSelect}
      onDoubleClick={onDoubleClick}
    >
      {filled && <span className="tt-cell-colorbar" aria-hidden="true" />}
      {warning && <span className="tt-warning-mark" title={warning} />}
      <div className="tt-cell-content">
        {cell?.subjectId ? (
          <>
            <span className="tt-subject" title={subjectName}>
              {subjectName}
            </span>
            {secondary && (
              <span className="tt-secondary" title={secondary}>
                {secondary}
              </span>
            )}
          </>
        ) : cell?.text ? (
          <span className="tt-cell-custom" title={cell.text}>
            {cell.text}
          </span>
        ) : null}
        <button
          type="button"
          className="tt-cell-caret"
          title={`Edit ${address}`}
          aria-label={`Edit ${address}`}
          onClick={onOpenEditor}
        >
          ▾
        </button>
      </div>
    </td>
  )
}
