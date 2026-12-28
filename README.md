# Timetable Generator — Frontend Prototype

A React + TypeScript frontend prototype for school timetable generation and management. Frontend only: no backend, database, authentication, or optimisation algorithms.

## Run locally

```bash
npm install
npm run dev
```

Build for production with `npm run build`.

## Structure

- `src/App.tsx` — application state, mock timetable versions, local Save (localStorage), export scope
- `src/components/TopToolbar.tsx` — Save, Export, Manage Constraints toggle, Time Tables, theme switch
- `src/components/ConstraintsWorkspace.tsx` — shared collapsible constraints side panel for all three views
- `src/components/MainNavigation.tsx` — Class Wise, Teacher Wise, Arrangement
- `src/components/ClassWiseView.tsx`, `TeacherWiseView.tsx`, `ArrangementView.tsx` — the three workspaces
- `src/components/TimetableGrid.tsx`, `TimetableCell.tsx` — spreadsheet grid with selection, editing, copy/paste, break rows, sticky headers
- `src/components/*Manager.tsx`, `*Selector.tsx` — sidebar managers and selectors
- `src/data/mockData.ts` — realistic classes, teachers, subjects, periods, constraints, timetable versions
- `src/state/` — catalog context and immutable version update helpers
- `src/utils/exportUtils.ts` — frontend-only Excel (`.xls`) and print-to-PDF exports

## Spreadsheet controls

- Click to select a cell, Shift+Click / Shift+Arrows to select a range
- Double-click, press Enter/F2, or click the ▾ on the selected cell to edit subject and teacher via dropdowns
- Arrow keys to navigate; `Ctrl/Cmd+C` and `Ctrl/Cmd+V` to copy/paste tab-separated values; Delete/Backspace to clear
- Empty cells remain genuinely empty; break rows are clearly distinguished and non-editable

All edits are local to the browser. **Save** stores the current configuration in `localStorage`; **Time Tables** switches between three mock versions or creates a draft copy.

**Manage Constraints** is an on/off toolbar toggle (beside Export). Turning it off removes the constraints panel completely so the timetable grid reclaims the space; constraints data is preserved and the panel reappears in the active view (with contextual entity selection in Class Wise and Teacher Wise). The **Light / Dark** switch in the top-right corner persists the selected theme in `localStorage`.

Visual styling uses a neutral desktop base with intentional colour: muted blue for active tabs, selections and primary actions; green for save confirmation and available-cell hover; amber corner marks on cells assigned to teachers listed as absent; red for destructive row actions; and a shared muted subject palette (blue, lavender, sage, yellow, dusty rose, cyan) consistent across all views.
