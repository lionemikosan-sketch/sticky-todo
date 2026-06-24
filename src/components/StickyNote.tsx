import { useEffect, useRef, useState } from 'react'
import type { Note } from '../types'
import { useStore } from '../store'
import { COLORS } from '../lib/colors'
import { formatDate, PRIORITY_LABEL } from '../lib/format'
import { highlight, noteMatches } from '../lib/highlight'
import { TaskRow } from './TaskRow'
import { NoteMenu } from './NoteMenu'
import { PinIcon, DotsIcon, ChevronIcon, PlusIcon } from './Icons'

interface Props {
  note: Note
}

const MIN_W = 240
const MIN_H = 140

export function StickyNote({ note }: Props) {
  const search = useStore((s) => s.search)
  const updateNote = useStore((s) => s.updateNote)
  const bringToFront = useStore((s) => s.bringToFront)
  const togglePinned = useStore((s) => s.togglePinned)
  const toggleCollapsed = useStore((s) => s.toggleCollapsed)
  const addTask = useStore((s) => s.addTask)
  const reorderTasks = useStore((s) => s.reorderTasks)

  const c = COLORS[note.color]

  const [menuOpen, setMenuOpen] = useState(false)
  const [editingTitle, setEditingTitle] = useState(false)
  const [title, setTitle] = useState(note.title)
  const [autoFocusTask, setAutoFocusTask] = useState<string | null>(null)

  // Local position/size during an active drag/resize for smoothness.
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const noteRef = useRef<Note>(note)
  noteRef.current = note

  useEffect(() => setTitle(note.title), [note.title])

  // ---- Drag to move (from header) ----
  const onHeaderPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.note__btn, .note__title-input')) return
    if (e.button !== 0) return
    bringToFront(note.id)
    const startX = e.clientX
    const startY = e.clientY
    const origX = note.x
    const origY = note.y
    let last = { x: origX, y: origY }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)

    const move = (ev: PointerEvent) => {
      last = {
        x: Math.max(0, origX + (ev.clientX - startX)),
        y: Math.max(0, origY + (ev.clientY - startY)),
      }
      setDrag(last)
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      updateNote(note.id, { x: last.x, y: last.y })
      setDrag(null)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  // ---- Resize (from bottom-right handle) ----
  const onResizePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation()
    bringToFront(note.id)
    const startX = e.clientX
    const startY = e.clientY
    const origW = note.width
    const origH = note.height
    let last = { w: origW, h: origH }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)

    const move = (ev: PointerEvent) => {
      last = {
        w: Math.max(MIN_W, origW + (ev.clientX - startX)),
        h: Math.max(MIN_H, origH + (ev.clientY - startY)),
      }
      setSize(last)
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      updateNote(note.id, { width: last.w, height: last.h })
      setSize(null)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const commitTitle = () => {
    setEditingTitle(false)
    if (title.trim() !== note.title) updateNote(note.id, { title: title.trim() || '無題' })
  }

  const handleAddTask = () => {
    const id = addTask(note.id)
    setAutoFocusTask(id)
  }

  // Dim notes that don't match the active search.
  const matched = noteMatches(search, {
    title: note.title,
    tasks: note.tasks.map((t) => t.text),
    memo: note.memo,
  })

  const x = drag?.x ?? note.x
  const y = drag?.y ?? note.y
  const w = size?.w ?? note.width
  const h = size?.h ?? note.height

  const doneCount = note.tasks.filter((t) => t.done).length

  const style = {
    left: x,
    top: y,
    width: w,
    height: note.collapsed ? 'auto' : h,
    zIndex: note.pinned ? 100000 + note.zIndex : note.zIndex,
    opacity: note.opacity,
    '--card-bg': c.bg,
    '--card-bg-strong': c.bgStrong,
    '--card-text': c.text,
    '--card-text-muted': c.textMuted,
    '--card-accent': c.accent,
    '--card-glow': c.glow,
  } as React.CSSProperties

  return (
    <article
      className={
        'note' +
        (note.collapsed ? ' is-collapsed' : '') +
        (search && !matched ? ' is-dimmed' : '') +
        (drag || size ? ' is-dragging' : '')
      }
      style={style}
      onPointerDown={() => bringToFront(note.id)}
    >
      <header className="note__header" onPointerDown={onHeaderPointerDown}>
        <div className="note__title-wrap">
          {editingTitle ? (
            <input
              className="note__title-input"
              value={title}
              autoFocus
              onChange={(e) => setTitle(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTitle()
                if (e.key === 'Escape') {
                  setTitle(note.title)
                  setEditingTitle(false)
                }
              }}
            />
          ) : (
            <h2 className="note__title" onDoubleClick={() => setEditingTitle(true)}>
              {highlight(note.title, search)}
            </h2>
          )}
        </div>

        <div className="note__header-actions">
          {note.type === 'todo' && note.priority && (
            <span className={'note__prio note__prio--' + note.priority}>
              {PRIORITY_LABEL[note.priority]}
            </span>
          )}
          <button
            className={'note__btn' + (note.pinned ? ' is-active' : '')}
            onClick={() => togglePinned(note.id)}
            title={note.pinned ? 'ピン留めを外す' : 'ピン留め'}
          >
            <PinIcon width={15} height={15} />
          </button>
          <button
            className="note__btn"
            onClick={() => toggleCollapsed(note.id)}
            title={note.collapsed ? '展開' : '折りたたみ'}
          >
            <ChevronIcon
              width={15}
              height={15}
              style={{ transform: note.collapsed ? 'rotate(-90deg)' : 'none' }}
            />
          </button>
          <button
            className={'note__btn' + (menuOpen ? ' is-active' : '')}
            onClick={() => setMenuOpen((v) => !v)}
            title="メニュー"
          >
            <DotsIcon width={15} height={15} />
          </button>
          {menuOpen && <NoteMenu note={note} onClose={() => setMenuOpen(false)} />}
        </div>
      </header>

      {!note.collapsed && (
        <div className="note__body">
          {note.type === 'memo' ? (
            <textarea
              className="note__memo"
              value={note.memo}
              placeholder="メモを入力…"
              onChange={(e) => updateNote(note.id, { memo: e.target.value })}
            />
          ) : (
            <div className="note__tasks">
              {note.tasks.map((t) => (
                <TaskRow
                  key={t.id}
                  noteId={note.id}
                  task={t}
                  accent={c.accent}
                  search={search}
                  autoFocus={autoFocusTask === t.id}
                  onDropReorder={(from, to) => reorderTasks(note.id, from, to)}
                />
              ))}
              <button className="note__add-task" onClick={handleAddTask}>
                <PlusIcon width={14} height={14} />
                タスクを追加
              </button>
            </div>
          )}
        </div>
      )}

      {!note.collapsed && (
        <footer className="note__footer">
          <span className="note__date">{formatDate(note.updatedAt.slice(0, 10))}</span>
          {note.type === 'todo' && note.tasks.length > 0 && (
            <span className="note__progress">
              {doneCount}/{note.tasks.length}
            </span>
          )}
        </footer>
      )}

      {!note.collapsed && (
        <div className="note__resize" onPointerDown={onResizePointerDown} title="リサイズ" />
      )}
    </article>
  )
}
