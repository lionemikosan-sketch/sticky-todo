import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppSettings, Note, NoteColor, NoteType, Priority, Task } from './types'
import { uid } from './lib/id'
import { createDemoNotes } from './lib/demoData'
import { COLOR_ORDER } from './lib/colors'

interface State {
  notes: Note[]
  settings: AppSettings
  search: string
  /** highest zIndex currently in use, so new/focused notes come to front */
  topZ: number
  /** true once demo data has been seeded (prevents re-seeding after clear) */
  seeded: boolean

  // ---- search ----
  setSearch: (q: string) => void

  // ---- settings ----
  setAlwaysOnTop: (v: boolean) => void

  // ---- notes ----
  addNote: (type?: NoteType) => string
  updateNote: (id: string, patch: Partial<Note>) => void
  removeNote: (id: string) => void
  duplicateNote: (id: string) => void
  bringToFront: (id: string) => void
  togglePinned: (id: string) => void
  toggleCollapsed: (id: string) => void
  setColor: (id: string, color: NoteColor) => void
  setNotePriority: (id: string, p?: Priority) => void
  setOpacity: (id: string, o: number) => void

  // ---- tasks ----
  addTask: (noteId: string, text?: string) => string
  updateTask: (noteId: string, taskId: string, patch: Partial<Task>) => void
  toggleTask: (noteId: string, taskId: string) => void
  removeTask: (noteId: string, taskId: string) => void
  reorderTasks: (noteId: string, fromId: string, toId: string) => void
}

const touch = (n: Note): Note => ({ ...n, updatedAt: new Date().toISOString() })

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      notes: [],
      settings: { alwaysOnTop: false },
      search: '',
      topZ: 10,
      seeded: false,

      setSearch: (q) => set({ search: q }),

      setAlwaysOnTop: (v) =>
        set((s) => ({ settings: { ...s.settings, alwaysOnTop: v } })),

      addNote: (type = 'todo') => {
        const id = uid()
        const z = get().topZ + 1
        // Stagger new notes near the centre so they don't stack exactly.
        const jitter = () => Math.round((Math.random() - 0.5) * 80)
        const note: Note = {
          id,
          type,
          title: type === 'memo' ? '新しいメモ' : '新しい付箋',
          color: COLOR_ORDER[get().notes.length % COLOR_ORDER.length],
          x: 360 + jitter(),
          y: 220 + jitter(),
          width: 320,
          height: 300,
          pinned: false,
          collapsed: false,
          opacity: 1,
          zIndex: z,
          tasks: type === 'todo' ? [{ id: uid(), text: '', done: false }] : [],
          memo: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        set((s) => ({ notes: [...s.notes, note], topZ: z }))
        return id
      },

      updateNote: (id, patch) =>
        set((s) => ({
          notes: s.notes.map((n) => (n.id === id ? touch({ ...n, ...patch }) : n)),
        })),

      removeNote: (id) =>
        set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      duplicateNote: (id) =>
        set((s) => {
          const src = s.notes.find((n) => n.id === id)
          if (!src) return s
          const z = s.topZ + 1
          const copy: Note = {
            ...src,
            id: uid(),
            title: src.title + ' のコピー',
            x: src.x + 28,
            y: src.y + 28,
            zIndex: z,
            tasks: src.tasks.map((t) => ({ ...t, id: uid() })),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }
          return { notes: [...s.notes, copy], topZ: z }
        }),

      bringToFront: (id) =>
        set((s) => {
          const z = s.topZ + 1
          return {
            topZ: z,
            notes: s.notes.map((n) => (n.id === id ? { ...n, zIndex: z } : n)),
          }
        }),

      togglePinned: (id) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? touch({ ...n, pinned: !n.pinned }) : n,
          ),
        })),

      toggleCollapsed: (id) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? touch({ ...n, collapsed: !n.collapsed }) : n,
          ),
        })),

      setColor: (id, color) =>
        set((s) => ({
          notes: s.notes.map((n) => (n.id === id ? touch({ ...n, color }) : n)),
        })),

      setNotePriority: (id, p) =>
        set((s) => ({
          notes: s.notes.map((n) => (n.id === id ? touch({ ...n, priority: p }) : n)),
        })),

      setOpacity: (id, o) =>
        set((s) => ({
          notes: s.notes.map((n) => (n.id === id ? { ...n, opacity: o } : n)),
        })),

      addTask: (noteId, text = '') => {
        const taskId = uid()
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === noteId
              ? touch({ ...n, tasks: [...n.tasks, { id: taskId, text, done: false }] })
              : n,
          ),
        }))
        return taskId
      },

      updateTask: (noteId, taskId, patch) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === noteId
              ? touch({
                  ...n,
                  tasks: n.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
                })
              : n,
          ),
        })),

      toggleTask: (noteId, taskId) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === noteId
              ? touch({
                  ...n,
                  tasks: n.tasks.map((t) =>
                    t.id === taskId ? { ...t, done: !t.done } : t,
                  ),
                })
              : n,
          ),
        })),

      removeTask: (noteId, taskId) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === noteId
              ? touch({ ...n, tasks: n.tasks.filter((t) => t.id !== taskId) })
              : n,
          ),
        })),

      reorderTasks: (noteId, fromId, toId) =>
        set((s) => ({
          notes: s.notes.map((n) => {
            if (n.id !== noteId) return n
            const tasks = [...n.tasks]
            const from = tasks.findIndex((t) => t.id === fromId)
            const to = tasks.findIndex((t) => t.id === toId)
            if (from === -1 || to === -1 || from === to) return n
            const [moved] = tasks.splice(from, 1)
            tasks.splice(to, 0, moved)
            return touch({ ...n, tasks })
          }),
        })),
    }),
    {
      name: 'sticky-todo-store',
      version: 1,
      // Seed demo data only on the very first launch (before any seeding).
      onRehydrateStorage: () => (state) => {
        if (state && !state.seeded && state.notes.length === 0) {
          const demo = createDemoNotes()
          state.notes = demo
          state.topZ = demo.length + 1
          state.seeded = true
        }
      },
    },
  ),
)
