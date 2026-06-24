import type { Note } from '../types'
import { uid } from './id'

const now = () => new Date().toISOString()

function task(text: string, done = false, extra: Partial<{ due: string; priority: 'high' | 'medium' | 'low' }> = {}) {
  return { id: uid(), text, done, ...extra }
}

/** Sample notes shown on first launch. Positions approximate the reference layout. */
export function createDemoNotes(): Note[] {
  const base = {
    type: 'todo' as const,
    pinned: true,
    collapsed: false,
    opacity: 1,
    memo: '',
    createdAt: now(),
    updatedAt: now(),
  }

  return [
    {
      ...base,
      id: uid(),
      title: '重要',
      color: 'amber',
      priority: 'high',
      x: 90,
      y: 130,
      width: 360,
      height: 340,
      zIndex: 1,
      tasks: [
        task('クライアント提案書の作成', false, { priority: 'high' }),
        task('2024年度予算の見直し', false, { priority: 'high' }),
        task('新製品リリース準備', true, { priority: 'medium' }),
        task('チームミーティング準備', false, { priority: 'medium' }),
        task('契約書の確認・送付', true),
      ],
    },
    {
      ...base,
      id: uid(),
      title: '今日',
      color: 'mint',
      priority: 'medium',
      x: 540,
      y: 165,
      width: 360,
      height: 330,
      zIndex: 2,
      tasks: [
        task('朝のメールチェック', true),
        task('ジムでトレーニング'),
        task('ランチミーティング（13:00〜）', false, { due: isoToday() }),
        task('資料の最終確認', false, { priority: 'medium' }),
        task('読書（30分）'),
      ],
    },
    {
      ...base,
      id: uid(),
      title: '今週',
      color: 'coral',
      priority: 'high',
      x: 1000,
      y: 235,
      width: 360,
      height: 320,
      zIndex: 3,
      tasks: [
        task('マーケティング戦略の見直し', false, { priority: 'high' }),
        task('デザインレビューの実施', true),
        task('開発チームとの進捗確認', false, { priority: 'medium' }),
        task('競合分析レポートの作成', false, { priority: 'low' }),
        task('週次レポートの提出', false, { due: isoInDays(2) }),
      ],
    },
    {
      ...base,
      id: uid(),
      type: 'memo',
      title: 'メモ',
      color: 'violet',
      priority: undefined,
      x: 150,
      y: 510,
      width: 330,
      height: 320,
      zIndex: 4,
      tasks: [],
      memo:
        '・新プロジェクトのアイデア\n  → ユーザー体験を向上させる機能\n  → シンプルで直感的なUI\n──────────\n次回会議のアジェンダ案：\n・プロジェクト進捗\n・課題とリスク\n・次のアクション',
    },
    {
      ...base,
      id: uid(),
      title: '買い物リスト',
      color: 'slate',
      priority: undefined,
      x: 690,
      y: 545,
      width: 320,
      height: 300,
      zIndex: 5,
      tasks: [
        task('牛乳'),
        task('卵', true),
        task('食パン'),
        task('鶏むね肉'),
        task('ブロッコリー'),
      ],
    },
  ]
}

function isoToday(): string {
  return new Date().toISOString().slice(0, 10)
}

function isoInDays(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}
