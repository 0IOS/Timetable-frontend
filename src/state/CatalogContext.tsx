import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { SUBJECTS, TEACHERS, subjectById, teacherById } from '../data/mockData'
import type { Subject, Teacher } from '../types'

interface Catalog {
  subjects: Subject[]
  getSubject: (id?: string) => Subject | undefined
  getTeacher: (id?: string) => Teacher | undefined
}

const CatalogContext = createContext<Catalog>({
  subjects: SUBJECTS,
  getSubject: subjectById,
  getTeacher: teacherById,
})

export function CatalogProvider({
  customSubjects,
  children,
}: {
  customSubjects: Subject[]
  children: ReactNode
}) {
  const value = useMemo<Catalog>(() => {
    const customIds = new Set(customSubjects.map((s) => s.id))
    const subjects = [...SUBJECTS.filter((s) => !customIds.has(s.id)), ...customSubjects]
    return {
      subjects,
      getSubject: (id) => subjects.find((s) => s.id === id),
      getTeacher: (id) => TEACHERS.find((t) => t.id === id),
    }
  }, [customSubjects])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export function useCatalog(): Catalog {
  return useContext(CatalogContext)
}
