import type { SelectHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  children: ReactNode
}

export function SelectField({ label, className = '', children, ...rest }: SelectFieldProps) {
  return (
    <div>
      {label && <label className="field-label">{label}</label>}
      <select className={`select ${className}`.trim()} {...rest}>
        {children}
      </select>
    </div>
  )
}

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export function TextInput({ label, className = '', ...rest }: TextInputProps) {
  return (
    <div>
      {label && <label className="field-label">{label}</label>}
      <input className={`input ${className}`.trim()} {...rest} />
    </div>
  )
}

interface IconButtonProps {
  title: string
  onClick: () => void
  children: ReactNode
  danger?: boolean
  disabled?: boolean
}

export function IconButton({ title, onClick, children, danger, disabled }: IconButtonProps) {
  return (
    <button
      type="button"
      className={`btn-icon ${danger ? 'danger' : ''}`.trim()}
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

export function FormActions({ onCancel, submitLabel = 'Save' }: { onCancel: () => void; submitLabel?: string }) {
  return (
    <div className="form-actions">
      <button type="button" className="btn btn-sm" onClick={onCancel}>
        Cancel
      </button>
      <button type="submit" className="btn btn-sm btn-primary">
        {submitLabel}
      </button>
    </div>
  )
}
