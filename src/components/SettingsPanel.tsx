import { useStore } from '../store'
import { COLOR_ORDER, COLORS } from '../lib/colors'

interface Props {
  onClose: () => void
}

export function SettingsPanel({ onClose }: Props) {
  const notes = useStore((s) => s.notes)
  const alwaysOnTop = useStore((s) => s.settings.alwaysOnTop)
  const setAlwaysOnTop = useStore((s) => s.setAlwaysOnTop)
  const addNote = useStore((s) => s.addNote)

  const toggleAOT = async () => {
    const next = !alwaysOnTop
    setAlwaysOnTop(next)
    await window.electronAPI?.setAlwaysOnTop(next)
  }

  return (
    <>
      <div className="settings__scrim" onClick={onClose} />
      <aside className="settings">
        <div className="settings__head">
          <h3>設定</h3>
          <button className="icon-btn" onClick={onClose} title="閉じる">
            ✕
          </button>
        </div>

        <section className="settings__section">
          <h4>表示</h4>
          <label className="settings__row">
            <span>常に手前に表示</span>
            <button
              className={'toggle' + (alwaysOnTop ? ' is-on' : '')}
              onClick={toggleAOT}
              role="switch"
              aria-checked={alwaysOnTop}
            >
              <span className="toggle__knob" />
            </button>
          </label>
          <p className="settings__hint">
            ウィンドウを常に最前面に固定し、他のアプリの上に表示します。
          </p>
        </section>

        <section className="settings__section">
          <h4>カラーパレット</h4>
          <div className="settings__palette">
            {COLOR_ORDER.map((c) => (
              <div key={c} className="settings__swatch">
                <span className="colordot" style={{ background: COLORS[c].bg }} />
                <span>{COLORS[c].label}</span>
              </div>
            ))}
          </div>
          <p className="settings__hint">
            各付箋のカラーは「…」メニューから個別に変更できます。
          </p>
        </section>

        <section className="settings__section">
          <h4>付箋を追加</h4>
          <div className="settings__addrow">
            <button className="btn" onClick={() => addNote('todo')}>
              ＋ TODO付箋
            </button>
            <button className="btn" onClick={() => addNote('memo')}>
              ＋ メモ付箋
            </button>
          </div>
        </section>

        <section className="settings__section">
          <h4>情報</h4>
          <div className="settings__row">
            <span>付箋の数</span>
            <strong>{notes.length}</strong>
          </div>
          <div className="settings__row">
            <span>自動保存</span>
            <strong style={{ color: 'var(--accent-green)' }}>有効 ●</strong>
          </div>
          <p className="settings__hint">
            すべての変更はローカルに自動保存され、再起動後も復元されます。
          </p>
        </section>
      </aside>
    </>
  )
}
