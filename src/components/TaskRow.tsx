import { useEffect, useRef, useState } from 'react'
import type { Priority, Task } from '../types'
import { useStore } from '../store'
import { formatDateShort, daysUntil, PRIORITY_LABEL } from '../lib/format'
import { highlight } from '../lib/highlight'
import { CheckIcon, TrashIcon, CalendarIcon, GripIcon } from './Icons'

interface Props {
  noteId: string
  task: Task
  accent: string
  search: string
  /** request focus on mount (newly added task) */
  autoFocus?: boolean
  onDropReorder: (fromId: string, toId: string) => void
}

const PRIORITY_CYCLE: (Priority | undefined)[] = ['high', 'medium', 'low', undefined]

export function TaskRow({ noteId, task, accent, search, autoFocus, onDropReorder }: Props) {
  const updateTask = useStore((s) => s.updateTask)
  const toggleTask = useStore((s) => s.toggleTask)
  const removeTask = useStore((s) => s.removeTask)

  const [editing, setEditing] = useState(autoFocus ?? false)
  const [text, setText] = useState(task.text)
  const [dragOver, setDragOver] = useState(false)
  const [showDate, setShowDate] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => setText(task.text), [task.text])

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing])

  const commit = () => {
    setEditing(false)
    if (text.trim() !== task.text) updateTask(noteId, task.id, { text: text.trim() })
  }

  const cyclePriority = () => {
    const i = PRIORITY_CYCLE.indexOf(task.priority)
    updateTask(noteId, task.id, { priority: PRIORITY_CYCLE[(i + 1) % PRIORITY_CYCLE.length] })
  }

  const due = daysUntil(task.due)
  const dueClass =
    due === null ? '' : due < 0 ? ' is-overdue' : due <= 1 ? ' is-soon' : ''

  return (
    <div
      className={
        'task' +
        (task.done ? ' is-done' : '') +
        (dragOver ? ' is-dragover' : '')
      }
      draggable={!editing}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/task', task.id)
        e.dataTransfer.effectAllowed = 'move'
      }}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('text/task')) {
          e.preventDefault()
          setDragOver(true)
        }
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragOver(false)
        const fromId = e.dataTransfer.getData('text/task')
        if (fromId && fromId !== task.id) onDropReorder(fromId, task.id)
      }}
    >
      <span className="task__grip" title="ドラッグで並び替え">
        <GripIcon width={14} height={14} />
      </span>

      <button
        className="task__check"
        onClick={() => toggleTask(noteId, task.id)}
        title={task.done ? '未完了に戻す' : '完了にする'}
        style={task.done ? { background: accent, borderColor: accent } : undefined}
      >
        {task.done && <CheckIcon width={13} height={13} />}
      </button>

      <div className="task__body">
        {editing ? (
          <input
            ref={inputRef}
            className="task__input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit()
              if (e.key === 'Escape') {
                setText(task.text)
                setEditing(false)
              }
            }}
            placeholder="タスクを入力…"
          />
        ) : (
          <span className="task__text" onClick={() => setEditing(true)}>
            {task.text ? highlight(task.text, search) : <em className="task__placeholder">タスクを入力…</em>}
          </span>
        )}

        {(task.due || task.priority) && (
          <div className="task__meta">
            {task.priority && (
              <span className={'pill pill--' + task.priority} onClick={cyclePriority}>
                {PRIORITY_LABEL[task.priority]}
              </span>
            )}
            {task.due && (
              <span className={'task__due' + dueClass}>
                <CalendarIcon width={11} height={11} />
                {formatDateShort(task.due)}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="task__tools">
        <button
          className={'task__tool' + (task.priority ? ' is-set' : '')}
          onClick={cyclePriority}
          title="優先度を変更（高→中→低→なし）"
        >
          {task.priority ? PRIORITY_LABEL[task.priority] : '–'}
        </button>
        <button
          className={'task__tool' + (task.due ? ' is-set' : '')}
          onClick={() => setShowDate((v) => !v)}
          title="期限を設定"
        >
          <CalendarIcon width={13} height={13} />
        </button>
        <button
          className="task__tool task__tool--danger"
          onClick={() => removeTask(noteId, task.id)}
          title="削除"
        >
          <TrashIcon width={13} height={13} />
        </button>
      </div>

      {showDate && (
        <div className="task__datepop" onMouseLeave={() => setShowDate(false)}>
          <input
            type="date"
            value={task.due ?? ''}
            onChange={(e) =>
              updateTask(noteId, task.id, { due: e.target.value || undefined })
            }
          />
          {task.due && (
            <button
              onClick={() => {
                updateTask(noteId, task.id, { due: undefined })
                setShowDate(false)
              }}
            >
              クリア
            </button>
          )}
        </div>
      )}
    </div>
  )
}
