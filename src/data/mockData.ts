import {
  DAYS,
  cellKey,
  type AbsentTeacher,
  type ClassInfo,
  type ConstraintItem,
  type PeriodRow,
  type SpecificConstraint,
  type Subject,
  type SubjectQuota,
  type Teacher,
  type TimetableGrid,
  type TimetableVersion,
} from '../types'

export const PERIODS: PeriodRow[] = [
  { id: 'p1', label: '1', start: '08:30', end: '09:20', kind: 'period' },
  { id: 'p2', label: '2', start: '09:20', end: '10:10', kind: 'period' },
  { id: 'p3', label: '3', start: '10:10', end: '11:00', kind: 'period' },
  { id: 'b1', label: 'Short Break', start: '11:00', end: '11:15', kind: 'break' },
  { id: 'p4', label: '4', start: '11:15', end: '12:05', kind: 'period' },
  { id: 'p5', label: '5', start: '12:05', end: '12:55', kind: 'period' },
  { id: 'b2', label: 'Lunch Break', start: '12:55', end: '13:45', kind: 'break' },
  { id: 'p6', label: '6', start: '13:45', end: '14:35', kind: 'period' },
  { id: 'p7', label: '7', start: '14:35', end: '15:25', kind: 'period' },
  { id: 'p8', label: '8', start: '15:25', end: '16:15', kind: 'period' },
]

export const TEACHERS: Teacher[] = [
  { id: 't1', name: 'Ananya Sharma', shortName: 'A. Sharma', designation: 'HOD Mathematics' },
  { id: 't2', name: 'Rajesh Verma', shortName: 'R. Verma', designation: 'Senior English' },
  { id: 't3', name: 'Meera Iyer', shortName: 'M. Iyer', designation: 'Science' },
  { id: 't4', name: 'Vikram Patel', shortName: 'V. Patel', designation: 'Social Studies' },
  { id: 't5', name: 'Priya Nair', shortName: 'P. Nair', designation: 'Hindi' },
  { id: 't6', name: 'Arjun Mehta', shortName: 'A. Mehta', designation: 'Computer Science' },
  { id: 't7', name: 'Sunita Rao', shortName: 'S. Rao', designation: 'Mathematics' },
  { id: 't8', name: 'Deepak Joshi', shortName: 'D. Joshi', designation: 'Physical Education' },
  { id: 't9', name: 'Kavita Deshmukh', shortName: 'K. Deshmukh', designation: 'Art & Craft' },
  { id: 't10', name: 'Neha Kulkarni', shortName: 'N. Kulkarni', designation: 'Music' },
  { id: 't11', name: 'Suresh Menon', shortName: 'S. Menon', designation: 'General Knowledge' },
  { id: 't12', name: 'Fatima Khan', shortName: 'F. Khan', designation: 'Librarian' },
]

export const SUBJECTS: Subject[] = [
  { id: 's1', name: 'Mathematics', code: 'MATH', color: '#7ea6d8', teacherId: 't1' },
  { id: 's2', name: 'English', code: 'ENG', color: '#d9a49b', teacherId: 't2' },
  { id: 's3', name: 'Science', code: 'SCI', color: '#92bfa6', teacherId: 't3' },
  { id: 's4', name: 'Social Studies', code: 'SST', color: '#b7a3d6', teacherId: 't4' },
  { id: 's5', name: 'Hindi', code: 'HIN', color: '#d9bd7c', teacherId: 't5' },
  { id: 's6', name: 'Computer Science', code: 'CS', color: '#83bfc9', teacherId: 't6' },
  { id: 's7', name: 'Physical Education', code: 'PE', color: '#d5a684', teacherId: 't8' },
  { id: 's8', name: 'Art & Craft', code: 'ART', color: '#c9a1c4', teacherId: 't9' },
  { id: 's9', name: 'Music', code: 'MUS', color: '#a9c394', teacherId: 't10' },
  { id: 's10', name: 'General Knowledge', code: 'GK', color: '#98b8bd', teacherId: 't11' },
]

export const CLASSES: ClassInfo[] = [
  { id: 'c1', grade: '6', section: 'A' },
  { id: 'c2', grade: '6', section: 'B' },
  { id: 'c3', grade: '7', section: 'A' },
  { id: 'c4', grade: '7', section: 'B' },
  { id: 'c5', grade: '8', section: 'A' },
  { id: 'c6', grade: '8', section: 'B' },
  { id: 'c7', grade: '9', section: 'A' },
  { id: 'c8', grade: '10', section: 'A' },
]

export const CLASS_TEACHERS: Record<string, string> = {
  c1: 't2',
  c2: 't4',
  c3: 't3',
  c4: 't7',
  c5: 't1',
  c6: 't6',
  c7: 't5',
  c8: 't11',
}

const DEFAULT_QUOTAS: SubjectQuota[] = [
  { subjectId: 's1', quota: 6 },
  { subjectId: 's2', quota: 6 },
  { subjectId: 's3', quota: 5 },
  { subjectId: 's4', quota: 4 },
  { subjectId: 's5', quota: 4 },
  { subjectId: 's6', quota: 3 },
  { subjectId: 's7', quota: 3 },
  { subjectId: 's8', quota: 2 },
  { subjectId: 's9', quota: 2 },
  { subjectId: 's10', quota: 2 },
]

export function classLabel(classId: string): string {
  const cls = CLASSES.find((c) => c.id === classId)
  return cls ? `${cls.grade} - ${cls.section}` : classId
}

export function subjectById(id?: string): Subject | undefined {
  return SUBJECTS.find((s) => s.id === id)
}

export function teacherById(id?: string): Teacher | undefined {
  return TEACHERS.find((t) => t.id === id)
}

/** Deterministic pseudo-random generator used only to build believable sample grids. */
function makeRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

function createSampleGrid(classIndex: number, quotas: SubjectQuota[]): TimetableGrid {
  const rand = makeRandom(104729 + classIndex * 7919)
  const bag: string[] = []
  quotas.forEach(({ subjectId, quota }) => {
    for (let i = 0; i < quota; i += 1) bag.push(subjectId)
  })

  // Fisher-Yates shuffle of the subject bag (sample data only, not a solver)
  for (let i = bag.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1))
    ;[bag[i], bag[j]] = [bag[j], bag[i]]
  }

  const slots: Array<{ periodId: string; day: (typeof DAYS)[number] }> = []
  PERIODS.filter((p) => p.kind === 'period').forEach((period) => {
    DAYS.forEach((day) => {
      // Saturday has a shorter schedule so blank cells are visible in sample data
      if (day === 'Saturday' && (period.id === 'p7' || period.id === 'p8')) return
      slots.push({ periodId: period.id, day })
    })
  })

  const grid: TimetableGrid = {}
  slots.forEach(({ periodId, day }) => {
    const subjectId = bag.pop()
    if (!subjectId) return
    const subject = subjectById(subjectId)
    if (!subject) return
    const teacherId =
      subjectId === 's1' && CLASSES[classIndex]?.section === 'B' ? 't7' : subject.teacherId
    grid[cellKey(periodId, day)] = { subjectId, teacherId }
  })
  return grid
}

function deriveTeacherClasses(grids: Record<string, TimetableGrid>): Record<string, string[]> {
  const map: Record<string, string[]> = {}
  TEACHERS.forEach((t) => {
    map[t.id] = []
  })
  Object.entries(grids).forEach(([classId, grid]) => {
    const seen = new Set<string>()
    Object.values(grid).forEach((cell) => {
      if (cell.teacherId && !seen.has(cell.teacherId)) {
        seen.add(cell.teacherId)
        map[cell.teacherId]?.push(classId)
      }
    })
  })
  return map
}

const BASE_ABSENT_TEACHERS: AbsentTeacher[] = [
  { id: 'a1', teacherId: 't5', reason: 'Medical leave' },
  { id: 'a2', teacherId: 't8', reason: 'Sports meet duty' },
]

const BASE_COMMON_CONSTRAINTS: ConstraintItem[] = [
  { id: 'cc1', text: 'No teacher may be assigned more than 4 periods in a single day' },
  { id: 'cc2', text: 'Avoid consecutive periods of the same subject for a class' },
  { id: 'cc3', text: 'Lunch break must remain free for all classes' },
  { id: 'cc4', text: 'Physical Education cannot be scheduled in period 1' },
]

const BASE_SPECIFIC_CONSTRAINTS: SpecificConstraint[] = [
  { id: 'sc1', entityType: 'Teacher Name', entityId: 't1', text: 'Not available on Monday, periods 1–2' },
  { id: 'sc2', entityType: 'Teacher Name', entityId: 't1', text: 'Maximum 3 periods per day' },
  { id: 'sc3', entityType: 'Teacher Name', entityId: 't3', text: 'Science lab preferred in double periods' },
  { id: 'sc4', entityType: 'Teacher Name', entityId: 't6', text: 'Computer lab shared with 8 - B; avoid clash' },
  { id: 'sc5', entityType: 'Teacher Name', entityId: 't2', text: 'Staff meeting on Wednesday, period 4' },
  { id: 'sc6', entityType: 'Teacher Name', entityId: 't8', text: 'No outdoor class after 15:25' },
  { id: 'sc7', entityType: 'Class', entityId: 'c1', text: 'Assembly on Monday, period 1' },
  { id: 'sc8', entityType: 'Subject', entityId: 's6', text: 'Requires computer lab allocation' },
]

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function createBaseVersion(): TimetableVersion {
  const subjectsByClass: Record<string, SubjectQuota[]> = {}
  const grids: Record<string, TimetableGrid> = {}
  CLASSES.forEach((cls, index) => {
    const quotas = clone(DEFAULT_QUOTAS)
    if (index % 3 === 1) {
      const cs = quotas.find((q) => q.subjectId === 's6')
      if (cs) cs.quota += 1
    }
    subjectsByClass[cls.id] = quotas
    grids[cls.id] = createSampleGrid(index, quotas)
  })

  return {
    id: 'v1',
    name: 'Main Timetable',
    label: 'Approved',
    updatedAt: '24 Dec 2026, 09:40',
    classTeachers: { ...CLASS_TEACHERS },
    teacherClasses: deriveTeacherClasses(grids),
    subjectsByClass,
    grids,
    absentTeachers: clone(BASE_ABSENT_TEACHERS),
    commonConstraints: clone(BASE_COMMON_CONSTRAINTS),
    specificConstraints: clone(BASE_SPECIFIC_CONSTRAINTS),
  }
}

export function createMockVersions(): TimetableVersion[] {
  const v1 = createBaseVersion()
  const v2 = clone(v1)
  v2.id = 'v2'
  v2.name = 'Revision A'
  v2.label = 'Draft'
  v2.updatedAt = '24 Dec 2026, 11:15'
  // Small realistic differences so switching versions is visible
  const c1 = v2.grids.c1
  const swapKey = cellKey('p2', 'Tuesday')
  const otherKey = cellKey('p4', 'Thursday')
  const tmp = c1[swapKey]
  c1[swapKey] = c1[otherKey]
  c1[otherKey] = tmp
  delete v2.grids.c2[cellKey('p8', 'Friday')]
  v2.absentTeachers.push({ id: 'a3', teacherId: 't6', reason: 'Lab inspection' })
  v2.commonConstraints.push({
    id: 'cc5',
    text: 'Saturday periods end at 13:45',
  })

  const v3 = clone(v1)
  v3.id = 'v3'
  v3.name = 'Exam Schedule'
  v3.label = 'Archive'
  v3.updatedAt = '18 Dec 2026, 16:05'
  Object.keys(v3.grids).forEach((classId) => {
    for (let i = 0; i < 5; i += 1) {
      delete v3.grids[classId][cellKey(`p${i + 1}`, 'Saturday')]
    }
  })
  v3.absentTeachers = [{ id: 'a4', teacherId: 't11', reason: 'Exam duty' }]

  return [v1, v2, v3]
}
