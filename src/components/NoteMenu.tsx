import { useEffect, useRef } from 'react'
import type { Note, Priority } from '../types'
import { useStore } from '../store'
import { COLOR_ORDER, COLORS } from '../lib/colors'
import { PRIORITY_LABEL } from '../lib/format'
import { CopyIcon, TrashIcon, PinIcon, NoteTypeIcon, MemoTypeIcon } from './Icons'

interface Props {
  note: Note
  onClose: () => void
}

const PRIORITIES: (Priority | undefined)[] = ['high', 'medium', 'low', undefined]

export function NoteMenu({ note, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const setColor = useStore((s) => s.setColor)
  const setNotePriority = useStore((s) => s.setNotePriority)
  const setOpacity = useStore((s) => s.setOpacity)
  const updateNote = useStore((s) => s.updateNote)
  const duplicateNote = useStore((s) => s.duplicateNote)
  const removeNote = useStore((s) => s.removeNote)
  const togglePinned = useStore((s) => s.togglePinned)

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div className="notemenu" ref={ref} onMouseDown={(e) => e.stopPropagation()}>
      <div className="notemenu__section-label">カラー</div>
      <div className="notemenu__colors">
        {COLOR_ORDER.map((c) => (
          <button
            key={c}
            className={'colordot' + (note.color === c ? ' is-active' : '')}
            style={{ background: COLORS[c].bg }}
            onClick={() => setColor(note.id, c)}
            title={COLORS[c].label}
          />
        ))}
      </div>

      {note.type === 'todo' && (
        <>
          <div className="notemenu__section-label">優先度ラベル</div>
          <div className="notemenu__priorities">
            {PRIORITIES.map((p) => (
              <button
                key={p ?? 'none'}
                className={
                  'prio-chip' +
                  (note.priority === p ? ' is-active' : '') +
                  (p ? ' prio-chip--' + p : '')
                }
                onClick={() => setNotePriority(note.id, p)}
              >
                {p ? PRIORITY_LABEL[p] : 'なし'}
              </button>
            ))}
          </div>
        </>
      )}

      <div className="notemenu__section-label">透明度</div>
      <input
        className="notemenu__opacity"
        type="range"
        min={0.4}
        max={1}
        step={0.05}
        value={note.opacity}
        onChange={(e) => setOpacity(note.id, Number(e.target.value))}
      />

      <div className="notemenu__divider" />

      <button className="notemenu__item" onClick={() => togglePinned(note.id)}>
        <PinIcon width={15} height={15} />
        {note.pinned ? 'ピン留めを外す' : 'ピン留め'}
      </button>
      <button
        className="notemenu__item"
        onClick={() => updateNote(note.id, { type: note.type === 'todo' ? 'memo' : 'todo' })}
      >
        {note.type === 'todo' ? <MemoTypeIcon width={15} height={15} /> : <NoteTypeIcon width={15} height={15} />}
        {note.type === 'todo' ? 'メモ型に切替' : 'TODO型に切替'}
      </button>
      <button
        className="notemenu__item"
        onClick={() => {
          duplicateNote(note.id)
          onClose()
        }}
      >
        <CopyIcon width={15} height={15} />
        複製
      </button>
      <button
        className="notemenu__item notemenu__item--danger"
        onClick={() => removeNote(note.id)}
      >
        <TrashIcon width={15} height={15} />
        削除
      </button>
    </div>
  )
}
