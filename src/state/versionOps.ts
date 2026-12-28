import type {
  AbsentTeacher,
  CellAssignment,
  ConstraintItem,
  SpecificConstraint,
  SubjectQuota,
  TimetableVersion,
} from '../types'

export interface CellUpdate {
  key: string
  cell: CellAssignment | undefined
}

function withGrid(
  version: TimetableVersion,
  classId: string,
  update: (grid: Record<string, CellAssignment>) => Record<string, CellAssignment>,
): TimetableVersion {
  return {
    ...version,
    grids: {
      ...version.grids,
      [classId]: update(version.grids[classId] ?? {}),
    },
  }
}

export function applyCellUpdates(
  version: TimetableVersion,
  classId: string,
  updates: CellUpdate[],
): TimetableVersion {
  return withGrid(version, classId, (grid) => {
    const next = { ...grid }
    updates.forEach(({ key, cell }) => {
      if (cell) next[key] = cell
      else delete next[key]
    })
    return next
  })
}

export function setQuotas(
  version: TimetableVersion,
  classId: string,
  quotas: SubjectQuota[],
): TimetableVersion {
  return {
    ...version,
    subjectsByClass: { ...version.subjectsByClass, [classId]: quotas },
  }
}

export function setTeacherClasses(
  version: TimetableVersion,
  teacherId: string,
  classIds: string[],
): TimetableVersion {
  return {
    ...version,
    teacherClasses: { ...version.teacherClasses, [teacherId]: classIds },
  }
}

export function setAbsentTeachers(
  version: TimetableVersion,
  items: AbsentTeacher[],
): TimetableVersion {
  return { ...version, absentTeachers: items }
}

export function setCommonConstraints(
  version: TimetableVersion,
  items: ConstraintItem[],
): TimetableVersion {
  return { ...version, commonConstraints: items }
}

export function setSpecificConstraints(
  version: TimetableVersion,
  items: SpecificConstraint[],
): TimetableVersion {
  return { ...version, specificConstraints: items }
}

export function absentTeacherIds(version: TimetableVersion): Set<string> {
  return new Set(version.absentTeachers.map((item) => item.teacherId))
}
