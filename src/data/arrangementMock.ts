import { CLASSES, PERIODS, TEACHERS, classLabel } from './mockData'
import { cellKey, type TimetableVersion } from '../types'

/** Static mock register for one school day (no backend or live sync). */
export const ARRANGEMENT_DAY = 'Tuesday' as const
export const ARRANGEMENT_WEEKDAY = 'Tuesday'
export const ARRANGEMENT_DATE = '29 December 2026'
export const ARRANGEMENT_ROW_COUNT = 4

export const PERIOD_COLUMNS = PERIODS.filter((period) => period.kind === 'period')

export interface AbsentTeacherRecord {
  id: string
  /** References TEACHERS so the register uses the same teacher catalog as other views. */
  teacherId: string
  reason: string
}

export interface ResolvedAbsentTeacher {
  id: string
  name: string
  reason: string
}

/** Static daily substitute assignment, tied to a real class/period in the active timetable. */
export interface ArrangementEntry {
  periodId: string
  classId: string
  substituteTeacherId: string
}

export interface ArrangementCell {
  teacher: string
  classSection: string
}

export interface DailyArrangement {
  absentTeachers: ResolvedAbsentTeacher[]
  /** rows[srNo][periodColumn]; null means the cell is genuinely empty. */
  rows: Array<Array<ArrangementCell | null>>
  filledCount: number
  periodsCovered: number
}

export const ABSENT_TEACHERS: AbsentTeacherRecord[] = [
  { id: 'a1', teacherId: 't2', reason: 'Sick leave' },
  { id: 'a2', teacherId: 't10', reason: 'Personal leave' },
  { id: 'a3', teacherId: 't8', reason: 'Sports meet duty' },
]

/**
 * Hand-written mock substitutions for Tuesday.
 * Each entry replaces an absent teacher for one real class/period; substitutes never
 * cover two classes in the same period.
 */
export const ARRANGEMENT_ENTRIES: ArrangementEntry[] = [
  { periodId: 'p1', classId: 'c7', substituteTeacherId: 't11' },
  { periodId: 'p2', classId: 'c1', substituteTeacherId: 't6' },
  { periodId: 'p3', classId: 'c6', substituteTeacherId: 't9' },
  { periodId: 'p4', classId: 'c4', substituteTeacherId: 't3' },
  { periodId: 'p5', classId: 'c4', substituteTeacherId: 't1' },
  { periodId: 'p5', classId: 'c7', substituteTeacherId: 't11' },
  { periodId: 'p6', classId: 'c4', substituteTeacherId: 't12' },
]

function teacherName(teacherId: string): string {
  return TEACHERS.find((teacher) => teacher.id === teacherId)?.name ?? teacherId
}

function classSection(classId: string): string {
  return CLASSES.find((cls) => cls.id === classId) ? classLabel(classId) : classId
}

/**
 * Builds the one-day register from the active version's Tuesday assignments.
 * Only periods actually taught by a listed absent teacher are filled, with the
 * static replacement teacher from ARRANGEMENT_ENTRIES.
 */
export function getDailyArrangement(version: TimetableVersion): DailyArrangement {
  const absentTeacherIds = new Set(ABSENT_TEACHERS.map((record) => record.teacherId))
  const absentTeachers: ResolvedAbsentTeacher[] = ABSENT_TEACHERS.map((record) => ({
    id: record.id,
    name: teacherName(record.teacherId),
    reason: record.reason,
  }))

  const rows: DailyArrangement['rows'] = Array.from({ length: ARRANGEMENT_ROW_COUNT }, () =>
    PERIOD_COLUMNS.map(() => null),
  )
  const usedRows = new Map<string, number>()

  ARRANGEMENT_ENTRIES.forEach((entry) => {
    const originalTeacherId =
      version.grids[entry.classId]?.[cellKey(entry.periodId, ARRANGEMENT_DAY)]?.teacherId
    if (!originalTeacherId || !absentTeacherIds.has(originalTeacherId)) return

    const colIndex = PERIOD_COLUMNS.findIndex((period) => period.id === entry.periodId)
    const rowIndex = usedRows.get(entry.periodId) ?? 0
    if (colIndex < 0 || rowIndex >= ARRANGEMENT_ROW_COUNT) return

    usedRows.set(entry.periodId, rowIndex + 1)
    rows[rowIndex][colIndex] = {
      teacher: teacherName(entry.substituteTeacherId),
      classSection: classSection(entry.classId),
    }
  })

  const filledCount = rows.reduce(
    (count, row) => count + row.filter((cell) => cell !== null).length,
    0,
  )

  return {
    absentTeachers,
    rows,
    filledCount,
    periodsCovered: usedRows.size,
  }
}
