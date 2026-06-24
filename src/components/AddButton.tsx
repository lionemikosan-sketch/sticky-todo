import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { PlusIcon, NoteTypeIcon, MemoTypeIcon } from './Icons'

export function AddButton() {
  const addNote = useStore((s) => s.addNote)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const add = (type: 'todo' | 'memo') => {
    addNote(type)
    setOpen(false)
  }

  return (
    <div className="fab" ref={ref}>
      {open && (
        <div className="fab__menu">
          <button className="fab__option" onClick={() => add('todo')}>
            <NoteTypeIcon width={16} height={16} />
            TODO付箋
          </button>
          <button className="fab__option" onClick={() => add('memo')}>
            <MemoTypeIcon width={16} height={16} />
            メモ付箋
          </button>
        </div>
      )}
      <button
        className={'fab__btn' + (open ? ' is-open' : '')}
        onClick={() => setOpen((v) => !v)}
        title="新しい付箋を追加 (⌘N)"
      >
        <PlusIcon width={26} height={26} />
      </button>
    </div>
  )
}
