import type { ReactNode } from 'react'

/** Split `text` and wrap case-insensitive matches of `query` in <mark>. */
export function highlight(text: string, query: string): ReactNode {
  const q = query.trim()
  if (!q) return text
  const lower = text.toLowerCase()
  const lowerQ = q.toLowerCase()
  const out: ReactNode[] = []
  let i = 0
  let key = 0
  while (i < text.length) {
    const idx = lower.indexOf(lowerQ, i)
    if (idx === -1) {
      out.push(text.slice(i))
      break
    }
    if (idx > i) out.push(text.slice(i, idx))
    out.push(
      <mark className="hl" key={key++}>
        {text.slice(idx, idx + q.length)}
      </mark>,
    )
    i = idx + q.length
  }
  return out
}

/** Does the note match the query in title, tasks, or memo? */
export function noteMatches(
  query: string,
  fields: { title: string; tasks: string[]; memo: string },
): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  if (fields.title.toLowerCase().includes(q)) return true
  if (fields.memo.toLowerCase().includes(q)) return true
  return fields.tasks.some((t) => t.toLowerCase().includes(q))
}
