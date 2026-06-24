import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { PinIcon, SearchIcon, GearIcon } from './Icons'

interface Props {
  onOpenSettings: () => void
}

/** True when running inside Electron (preload bridge present). */
const isElectron = typeof window !== 'undefined' && !!window.electronAPI

export function TopBar({ onOpenSettings }: Props) {
  const search = useStore((s) => s.search)
  const setSearch = useStore((s) => s.setSearch)
  const alwaysOnTop = useStore((s) => s.settings.alwaysOnTop)
  const setAlwaysOnTop = useStore((s) => s.setAlwaysOnTop)
  const inputRef = useRef<HTMLInputElement>(null)
  const [maximized, setMaximized] = useState(false)

  // Allow Cmd/Ctrl+K to focus the search box (handled globally in App,
  // but we also expose the ref through a custom event for safety).
  useEffect(() => {
    const focus = () => inputRef.current?.focus()
    window.addEventListener('focus-search', focus)
    return () => window.removeEventListener('focus-search', focus)
  }, [])

  useEffect(() => {
    return window.electronAPI?.onMaximizeChange(setMaximized)
  }, [])

  const toggleAlwaysOnTop = async () => {
    const next = !alwaysOnTop
    setAlwaysOnTop(next)
    await window.electronAPI?.setAlwaysOnTop(next)
  }

  return (
    <header className="topbar">
      <div className="topbar__brand">
        <div className="topbar__logo" aria-hidden>
          <span>📝</span>
        </div>
        <span className="topbar__title">Sticky TODO</span>
      </div>

      <div className="topbar__search">
        <SearchIcon className="topbar__search-icon" width={18} height={18} />
        <input
          ref={inputRef}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="タスクやメモを検索…"
          spellCheck={false}
        />
        {search ? (
          <button
            className="topbar__search-clear"
            onClick={() => setSearch('')}
            title="検索をクリア"
          >
            ✕
          </button>
        ) : (
          <kbd className="topbar__kbd">⌘K</kbd>
        )}
      </div>

      <div className="topbar__actions">
        {isElectron && (
          <button
            className={'icon-btn' + (alwaysOnTop ? ' is-active' : '')}
            onClick={toggleAlwaysOnTop}
            title={alwaysOnTop ? '常に手前に表示: ON' : '常に手前に表示: OFF'}
          >
            <PinIcon />
          </button>
        )}
        <button className="icon-btn" onClick={onOpenSettings} title="設定">
          <GearIcon />
        </button>

        {isElectron && (
        <div className="topbar__window-controls">
          <button
            className="winbtn"
            onClick={() => window.electronAPI?.minimize()}
            title="最小化"
          >
            <svg width="11" height="11" viewBox="0 0 11 11">
              <rect x="1" y="5" width="9" height="1" fill="currentColor" />
            </svg>
          </button>
          <button
            className="winbtn"
            onClick={() => window.electronAPI?.maximize()}
            title="最大化"
          >
            {maximized ? (
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor">
                <rect x="2.5" y="0.5" width="6" height="6" />
                <rect x="0.5" y="2.5" width="6" height="6" fill="var(--bg)" />
              </svg>
            ) : (
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor">
                <rect x="1" y="1" width="9" height="9" />
              </svg>
            )}
          </button>
          <button
            className="winbtn winbtn--close"
            onClick={() => window.electronAPI?.close()}
            title="閉じる"
          >
            <svg width="11" height="11" viewBox="0 0 11 11" stroke="currentColor">
              <path d="M1 1l9 9M10 1l-9 9" />
            </svg>
          </button>
        </div>
        )}
      </div>
    </header>
  )
}
