export type NoteType = 'todo' | 'memo'

export type Priority = 'high' | 'medium' | 'low'

/** Available sticky note colors (keys map to CSS theme variables). */
export type NoteColor =
  | 'amber'
  | 'mint'
  | 'coral'
  | 'violet'
  | 'slate'

export interface Task {
  id: string
  text: string
  done: boolean
  /** ISO date string (YYYY-MM-DD) or undefined when no due date. */
  due?: string
  priority?: Priority
}

export interface Note {
  id: string
  type: NoteType
  title: string
  color: NoteColor
  /** Optional note-level priority badge shown in the header. */
  priority?: Priority
  x: number
  y: number
  width: number
  height: number
  pinned: boolean
  collapsed: boolean
  /** 0.4 - 1.0 */
  opacity: number
  zIndex: number
  tasks: Task[]
  /** Free-form text for memo-type notes. */
  memo: string
  createdAt: string
  updatedAt: string
}

export interface AppSettings {
  alwaysOnTop: boolean
}
