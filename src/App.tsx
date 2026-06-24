import { useEffect, useState } from 'react'
import { useStore } from './store'
import { TopBar } from './components/TopBar'
import { StickyNote } from './components/StickyNote'
import { AddButton } from './components/AddButton'
import { SettingsPanel } from './components/SettingsPanel'
import { CloudIcon } from './components/Icons'

export default function App() {
  const notes = useStore((s) => s.notes)
  const search = useStore((s) => s.search)
  const addNote = useStore((s) => s.addNote)
  const alwaysOnTop = useStore((s) => s.settings.alwaysOnTop)
  const [settingsOpen, setSettingsOpen] = useState(false)

  // Re-apply always-on-top to the real window on launch.
  useEffect(() => {
    window.electronAPI?.setAlwaysOnTop(alwaysOnTop)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Global keyboard shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        window.dispatchEvent(new Event('focus-search'))
      }
      if (mod && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        addNote('todo')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [addNote])

  const visibleCount = notes.length

  return (
    <div className="app">
      <TopBar onOpenSettings={() => setSettingsOpen(true)} />

      <main className="board">
        <div className="board__hint">
          <span className="board__hint-grip">⠿</span>
          <span>
            ドラッグで自由に移動できます
            <br />
            デスクトップ上の好きな場所に配置！
          </span>
        </div>

        {notes.map((note) => (
          <StickyNote key={note.id} note={note} />
        ))}

        {visibleCount === 0 && (
          <div className="board__empty">
            <p>付箋がありません</p>
            <button className="btn btn--primary" onClick={() => addNote('todo')}>
              ＋ 最初の付箋を作成
            </button>
          </div>
        )}

        <div className="board__status">
          <CloudIcon width={16} height={16} />
          <span>自動同期: 有効</span>
          <span className="board__status-dot" />
        </div>
      </main>

      <AddButton />

      {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}

      {search && (
        <div className="searchbadge">
          「{search}」で絞り込み中
        </div>
      )}
    </div>
  )
}
