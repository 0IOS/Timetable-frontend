import { ExportMenu } from './ExportMenu'
import { ThemeSwitch, type Theme } from './ThemeSwitch'
import { TimetableVersionSelector } from './TimetableVersionSelector'
import type { ExportSheet } from '../utils/exportUtils'
import type { TimetableVersion } from '../types'

interface TopToolbarProps {
  versions: TimetableVersion[]
  activeVersionId: string
  status: string
  dirty: boolean
  constraintsVisible: boolean
  theme: Theme
  onSave: () => void
  onToggleConstraints: () => void
  onThemeChange: (theme: Theme) => void
  onSelectVersion: (id: string) => void
  onDuplicateVersion: () => void
  getExportSheet: () => ExportSheet
}

export function TopToolbar({
  versions,
  activeVersionId,
  status,
  dirty,
  constraintsVisible,
  theme,
  onSave,
  onToggleConstraints,
  onThemeChange,
  onSelectVersion,
  onDuplicateVersion,
  getExportSheet,
}: TopToolbarProps) {
  return (
    <header className="top-toolbar">
      <div className="toolbar-brand">
        <span className="toolbar-brand-name">Timetable</span>
      </div>
      <div className="toolbar-actions">
        {(status || dirty) && (
          <span
            className={`toolbar-status ${dirty && !status ? 'is-dirty' : ''}`.trim()}
            role="status"
          >
            {status || 'Unsaved changes'}
          </span>
        )}
        <button type="button" className="btn btn-primary" onClick={onSave}>
          Save
        </button>
        <ExportMenu getSheet={getExportSheet} />
        <button
          type="button"
          className={`btn btn-toggle ${constraintsVisible ? 'is-on' : ''}`.trim()}
          aria-pressed={constraintsVisible}
          onClick={onToggleConstraints}
          title={constraintsVisible ? 'Hide constraints workspace' : 'Show constraints workspace'}
        >
          <span className="toggle-indicator" aria-hidden="true" />
          Manage Constraints
        </button>
        <TimetableVersionSelector
          versions={versions}
          activeVersionId={activeVersionId}
          onSelect={onSelectVersion}
          onDuplicate={onDuplicateVersion}
        />
      </div>
      <ThemeSwitch theme={theme} onChange={onThemeChange} />
    </header>
  )
}
