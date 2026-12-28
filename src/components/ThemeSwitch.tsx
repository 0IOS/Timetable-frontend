export type Theme = 'light' | 'dark'

interface ThemeSwitchProps {
  theme: Theme
  onChange: (theme: Theme) => void
}

export function ThemeSwitch({ theme, onChange }: ThemeSwitchProps) {
  return (
    <div className="theme-switch" role="group" aria-label="Colour theme">
      <button
        type="button"
        className={`theme-option ${theme === 'light' ? 'active' : ''}`.trim()}
        aria-pressed={theme === 'light'}
        onClick={() => onChange('light')}
      >
        Light
      </button>
      <button
        type="button"
        className={`theme-option ${theme === 'dark' ? 'active' : ''}`.trim()}
        aria-pressed={theme === 'dark'}
        onClick={() => onChange('dark')}
      >
        Dark
      </button>
    </div>
  )
}
