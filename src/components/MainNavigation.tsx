import type { MainTab } from '../types'

const TABS: Array<{ id: MainTab; label: string }> = [
  { id: 'class-wise', label: 'Class Wise' },
  { id: 'teacher-wise', label: 'Teacher Wise' },
  { id: 'arrangement', label: 'Arrangement' },
]

interface MainNavigationProps {
  activeTab: MainTab
  contextLabel: string
  onSelect: (tab: MainTab) => void
}

export function MainNavigation({ activeTab, contextLabel, onSelect }: MainNavigationProps) {
  return (
    <nav className="main-navigation" aria-label="Main navigation">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`.trim()}
          aria-current={activeTab === tab.id ? 'page' : undefined}
          onClick={() => onSelect(tab.id)}
        >
          {tab.label}
        </button>
      ))}
      <span className="nav-context">{contextLabel}</span>
    </nav>
  )
}
