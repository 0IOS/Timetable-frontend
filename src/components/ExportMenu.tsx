import { useRef, useState } from 'react'
import { useClickOutside } from '../hooks/useClickOutside'
import { exportExcel, exportPdf, type ExportSheet } from '../utils/exportUtils'

interface ExportMenuProps {
  getSheet: () => ExportSheet
}

export function ExportMenu({ getSheet }: ExportMenuProps) {
  const [open, setOpen] = useState(false)
  const anchorRef = useRef<HTMLDivElement>(null)
  useClickOutside(anchorRef, () => setOpen(false), open)

  return (
    <div className="dropdown-anchor" ref={anchorRef}>
      <button
        type="button"
        className="btn"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        Export <span className="btn-caret">▼</span>
      </button>
      {open && (
        <div className="dropdown-menu" role="menu">
          <div className="dropdown-heading">Export active view (all timetables)</div>
          <button
            type="button"
            className="dropdown-item"
            role="menuitem"
            onClick={() => {
              exportPdf(getSheet())
              setOpen(false)
            }}
          >
            <span>Export as PDF</span>
            <span className="dropdown-item-meta">Print</span>
          </button>
          <button
            type="button"
            className="dropdown-item"
            role="menuitem"
            onClick={() => {
              exportExcel(getSheet())
              setOpen(false)
            }}
          >
            <span>Export as Excel</span>
            <span className="dropdown-item-meta">.xls</span>
          </button>
        </div>
      )}
    </div>
  )
}
