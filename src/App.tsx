import { useEffect, useRef, useState } from 'react'
import { ArrangementView } from './components/ArrangementView'
import { ClassWiseView } from './components/ClassWiseView'
import { MainNavigation } from './components/MainNavigation'
import { TeacherWiseView } from './components/TeacherWiseView'
import { TopToolbar } from './components/TopToolbar'
import type { Theme } from './components/ThemeSwitch'
import {
  ARRANGEMENT_DATE,
  ARRANGEMENT_WEEKDAY,
  PERIOD_COLUMNS,
  getDailyArrangement,
} from './data/arrangementMock'
import {
  CLASSES,
  SUBJECTS,
  TEACHERS,
  classLabel,
  createMockVersions,
} from './data/mockData'
import { CatalogProvider } from './state/CatalogContext'
import type {
  MainTab,
  Subject,
  TimetableGrid,
  TimetableVersion,
} from './types'
import type { ExportSheet } from './utils/exportUtils'

const STORAGE_KEY = 'timetable-generator-prototype'
const THEME_KEY = 'timetable-generator-theme'
const DEFAULT_CLASS_ID = CLASSES[0].id
const DEFAULT_TEACHER_ID = TEACHERS[0].id

interface PersistedState {
  versions: TimetableVersion[]
  activeVersionId: string
  customSubjects: Subject[]
  selectedClassId: string
  selectedTeacherId: string
}

function loadPersisted(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as Partial<PersistedState>
    if (!Array.isArray(data.versions) || data.versions.length === 0) return null
    if (!Array.isArray(data.customSubjects)) return null
    const validVersions = data.versions.every(
      (v) =>
        v &&
        typeof v.id === 'string' &&
        v.grids &&
        typeof v.grids === 'object' &&
        !Array.isArray(v.grids) &&
        v.teacherClasses &&
        typeof v.teacherClasses === 'object' &&
        !Array.isArray(v.teacherClasses),
    )
    if (!validVersions) return null
    return data as PersistedState
  } catch {
    return null
  }
}

export interface ArrangementColumn {
  id: string
  label: string
}

export default function App() {
  const [initial] = useState(() => loadPersisted())
  const [versions, setVersions] = useState<TimetableVersion[]>(
    () => initial?.versions ?? createMockVersions(),
  )
  const [activeVersionId, setActiveVersionId] = useState(
    () => initial?.activeVersionId ?? 'v1',
  )
  const [customSubjects, setCustomSubjects] = useState<Subject[]>(
    () => initial?.customSubjects ?? [],
  )
  const [selectedClassId, setSelectedClassId] = useState(
    () => initial?.selectedClassId ?? DEFAULT_CLASS_ID,
  )
  const [selectedTeacherId, setSelectedTeacherId] = useState(
    () => initial?.selectedTeacherId ?? DEFAULT_TEACHER_ID,
  )
  const [activeTab, setActiveTab] = useState<MainTab>('class-wise')
  const [constraintsVisible, setConstraintsVisible] = useState(true)
  const [arrangementColumns, setArrangementColumns] = useState<ArrangementColumn[]>([])
  const [theme, setTheme] = useState<Theme>(() =>
    localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark',
  )
  const [status, setStatus] = useState('')
  const [dirty, setDirty] = useState(false)
  const statusTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // Theme still applies for this session if storage is unavailable
    }
  }, [theme])

  useEffect(() => {
    return () => {
      window.clearTimeout(statusTimer.current)
    }
  }, [])

  const activeVersion =
    versions.find((v) => v.id === activeVersionId) ?? versions[0]

  function flashStatus(message: string) {
    window.clearTimeout(statusTimer.current)
    setStatus(message)
    statusTimer.current = window.setTimeout(() => setStatus(''), 4000)
  }

  function updateActiveVersion(updater: (version: TimetableVersion) => TimetableVersion) {
    setVersions((prev) =>
      prev.map((v) => (v.id === activeVersion.id ? updater(v) : v)),
    )
    setDirty(true)
    setStatus('')
  }

  function handleSave() {
    const payload: PersistedState = {
      versions,
      activeVersionId: activeVersion.id,
      customSubjects,
      selectedClassId,
      selectedTeacherId,
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      setDirty(false)
      flashStatus(`Saved locally at ${time}`)
    } catch {
      flashStatus('Unable to save locally')
    }
  }

  function handleToggleConstraints() {
    setConstraintsVisible((visible) => !visible)
  }

  function handleSelectVersion(id: string) {
    setActiveVersionId(id)
    setDirty(true)
    flashStatus(`Switched to ${versions.find((v) => v.id === id)?.name ?? 'timetable'}`)
  }

  function handleDuplicateVersion() {
    const now = new Date().toISOString().slice(0, 16).replace('T', ', ')
    const copy: TimetableVersion = JSON.parse(JSON.stringify(activeVersion))
    copy.id = `v-${Date.now()}`
    copy.name = `${activeVersion.name} (Copy)`
    copy.label = 'Draft'
    copy.updatedAt = `${now}`
    setVersions((prev) => [...prev, copy])
    setActiveVersionId(copy.id)
    setDirty(true)
    flashStatus(`Created ${copy.name}`)
  }

  function handleAddSubject(subject: Subject) {
    setCustomSubjects((prev) => [...prev, subject])
    setDirty(true)
  }

  function handleUpdateSubject(subjectId: string, patch: Partial<Subject>) {
    setCustomSubjects((prev) => {
      const base = prev.find((s) => s.id === subjectId) ?? SUBJECTS.find((s) => s.id === subjectId)
      if (!base) return prev
      const updated = { ...base, ...patch }
      return [...prev.filter((s) => s.id !== subjectId), updated]
    })
    setDirty(true)
  }

  function buildTeacherGrid(teacherId: string): TimetableGrid {
    const classIds = activeVersion.teacherClasses[teacherId] ?? []
    const grid: TimetableGrid = {}
    classIds.forEach((classId) => {
      Object.entries(activeVersion.grids[classId] ?? {}).forEach(([key, cell]) => {
        if (cell.teacherId === teacherId && !grid[key]) {
          grid[key] = { ...cell, label: classLabel(classId) }
        }
      })
    })
    return grid
  }

  function getExportSheet(): ExportSheet {
    const customIds = new Set(customSubjects.map((s) => s.id))
    const allSubjects = [...SUBJECTS.filter((s) => !customIds.has(s.id)), ...customSubjects]
    const catalog = {
      getSubject: (id?: string) => allSubjects.find((s) => s.id === id),
      getTeacher: (id?: string) => TEACHERS.find((t) => t.id === id),
    }

    if (activeTab === 'class-wise') {
      return {
        title: `All Class Timetables — ${activeVersion.name}`,
        grids: CLASSES.map((cls) => {
          const teacher = catalog.getTeacher(activeVersion.classTeachers[cls.id])
          return {
            label: `${classLabel(cls.id)}${teacher ? ` — Class Teacher: ${teacher.name}` : ''}`,
            grid: activeVersion.grids[cls.id] ?? {},
          }
        }),
        ...catalog,
      }
    }

    if (activeTab === 'teacher-wise') {
      return {
        title: `All Teacher Timetables — ${activeVersion.name}`,
        grids: TEACHERS.map((teacher) => ({
          label: `${teacher.name} (${teacher.shortName}) — ${teacher.designation}`,
          grid: buildTeacherGrid(teacher.id),
        })),
        ...catalog,
      }
    }

    // Arrangement: the one daily substitute-teacher register
    const arrangement = getDailyArrangement(activeVersion)
    return {
      title: `Daily Substitute Arrangement — ${ARRANGEMENT_WEEKDAY}, ${ARRANGEMENT_DATE}`,
      daily: {
        weekday: ARRANGEMENT_WEEKDAY,
        date: ARRANGEMENT_DATE,
        absentTeachers: arrangement.absentTeachers,
        periods: PERIOD_COLUMNS.map((period) => ({
          label: period.label,
          time: `${period.start} – ${period.end}`,
        })),
        rows: arrangement.rows,
      },
      ...catalog,
    }
  }

  return (
    <CatalogProvider customSubjects={customSubjects}>
      <div className="app">
        <TopToolbar
          versions={versions}
          activeVersionId={activeVersion.id}
          status={status}
          dirty={dirty}
          constraintsVisible={constraintsVisible}
          theme={theme}
          onSave={handleSave}
          onToggleConstraints={handleToggleConstraints}
          onThemeChange={setTheme}
          onSelectVersion={handleSelectVersion}
          onDuplicateVersion={handleDuplicateVersion}
          getExportSheet={getExportSheet}
        />
        <MainNavigation
          activeTab={activeTab}
          contextLabel={`${activeVersion.name} · ${activeVersion.label}`}
          onSelect={setActiveTab}
        />
        <div style={{ display: activeTab === 'class-wise' ? 'contents' : 'none' }}>
          <ClassWiseView
            version={activeVersion}
            selectedClassId={selectedClassId}
            onSelectClass={setSelectedClassId}
            onUpdateVersion={updateActiveVersion}
            onAddSubject={handleAddSubject}
            onUpdateSubject={handleUpdateSubject}
            showConstraints={constraintsVisible}
          />
        </div>
        <div style={{ display: activeTab === 'teacher-wise' ? 'contents' : 'none' }}>
          <TeacherWiseView
            version={activeVersion}
            selectedTeacherId={selectedTeacherId}
            onSelectTeacher={setSelectedTeacherId}
            onUpdateVersion={updateActiveVersion}
            showConstraints={constraintsVisible}
          />
        </div>
        <div style={{ display: activeTab === 'arrangement' ? 'contents' : 'none' }}>
          <ArrangementView
            version={activeVersion}
            onUpdateVersion={updateActiveVersion}
            showConstraints={constraintsVisible}
            columns={arrangementColumns}
            onColumnsChange={setArrangementColumns}
          />
        </div>
      </div>
    </CatalogProvider>
  )
}
