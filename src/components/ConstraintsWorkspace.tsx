import { setCommonConstraints, setSpecificConstraints } from '../state/versionOps'
import type { ConstraintEntityType, TimetableVersion } from '../types'
import { ConstraintManager } from './ConstraintManager'

export interface ConstraintContext {
  type: ConstraintEntityType
  id: string
}

interface ConstraintsWorkspaceProps {
  version: TimetableVersion
  contextLabel?: string
  contextEntity?: ConstraintContext
  onUpdateVersion: (updater: (version: TimetableVersion) => TimetableVersion) => void
}

/** Reusable constraints side panel shown in every view when the toolbar toggle is on. */
export function ConstraintsWorkspace({
  version,
  contextLabel,
  contextEntity,
  onUpdateVersion,
}: ConstraintsWorkspaceProps) {
  return (
    <aside className="panel panel-constraints">
      <div className="panel-header">
        <span>Manage Constraints</span>
        {contextLabel && <span className="panel-header-context">{contextLabel}</span>}
      </div>
      <ConstraintManager
        commonConstraints={version.commonConstraints}
        specificConstraints={version.specificConstraints}
        contextEntity={contextEntity}
        onChangeCommon={(items) =>
          onUpdateVersion((v) => setCommonConstraints(v, items))
        }
        onChangeSpecific={(items) =>
          onUpdateVersion((v) => setSpecificConstraints(v, items))
        }
      />
    </aside>
  )
}
