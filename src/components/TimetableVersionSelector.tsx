import { useRef, useState } from 'react'
import { useClickOutside } from '../hooks/useClickOutside'
import type { TimetableVersion } from '../types'

interface TimetableVersionSelectorProps {
  versions: TimetableVersion[]
  activeVersionId: string
  onSelect: (id: string) => void
  onDuplicate: () => void
}

export function TimetableVersionSelector({
  versions,
  activeVersionId,
  onSelect,
  onDuplicate,
}: TimetableVersionSelectorProps) {
  const [open, setOpen] = useState(false)
  const anchorRef = useRef<HTMLDivElement>(null)
  useClickOutside(anchorRef, () => setOpen(false), open)
  const active = versions.find((v) => v.id === activeVersionId)

  return (
    <div className="dropdown-anchor" ref={anchorRef}>
      <button
        type="button"
        className="btn"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        Time Tables <span className="btn-caret">▼</span>
      </button>
      {open && (
        <div className="dropdown-menu" role="menu" style={{ minWidth: 270 }}>
          <div className="dropdown-heading">Available timetable versions</div>
          {versions.map((version) => (
            <button
              key={version.id}
              type="button"
              role="menuitem"
              className={`dropdown-item ${version.id === activeVersionId ? 'is-active' : ''}`.trim()}
              onClick={() => {
                onSelect(version.id)
                setOpen(false)
              }}
            >
              <div>
                <div>{version.name}</div>
                <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 2 }}>
                  Updated {version.updatedAt}
                </div>
              </div>
              <span className="dropdown-item-meta">{version.label}</span>
            </button>
          ))}
          <div className="dropdown-divider" />
          <button
            type="button"
            role="menuitem"
            className="dropdown-item"
            onClick={() => {
              onDuplicate()
              setOpen(false)
            }}
          >
            <span>+ Create draft from {active?.name ?? 'current'}</span>
          </button>
        </div>
      )}
    </div>
  )
}
