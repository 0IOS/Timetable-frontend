export type Day =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'

export const DAYS: Day[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

export type PeriodKind = 'period' | 'break'

export interface PeriodRow {
  id: string
  label: string
  start: string
  end: string
  kind: PeriodKind
}

export interface Teacher {
  id: string
  name: string
  shortName: string
  designation: string
}

export interface Subject {
  id: string
  name: string
  code: string
  color: string
  teacherId: string
}

export interface ClassInfo {
  id: string
  grade: string
  section: string
}

export interface SubjectQuota {
  subjectId: string
  quota: number
}

export interface CellAssignment {
  subjectId?: string
  teacherId?: string
  text?: string
  /** Optional context label, e.g. the class a teacher's period belongs to */
  label?: string
}

/** Key format: `${periodId}|${day}` */
export type TimetableGrid = Record<string, CellAssignment>

export interface AbsentTeacher {
  id: string
  teacherId: string
  reason: string
}

export interface ConstraintItem {
  id: string
  text: string
}

export type ConstraintEntityType = 'Teacher Name' | 'Class' | 'Subject'

export interface SpecificConstraint {
  id: string
  entityType: ConstraintEntityType
  entityId: string
  text: string
}

export interface TimetableVersion {
  id: string
  name: string
  label: string
  updatedAt: string
  classTeachers: Record<string, string>
  teacherClasses: Record<string, string[]>
  subjectsByClass: Record<string, SubjectQuota[]>
  grids: Record<string, TimetableGrid>
  absentTeachers: AbsentTeacher[]
  commonConstraints: ConstraintItem[]
  specificConstraints: SpecificConstraint[]
}

export type MainTab = 'class-wise' | 'teacher-wise' | 'arrangement'

export function cellKey(periodId: string, day: Day): string {
  return `${periodId}|${day}`
}

export function parseCellKey(key: string): { periodId: string; day: Day } {
  const [periodId, day] = key.split('|')
  return { periodId, day: day as Day }
}
