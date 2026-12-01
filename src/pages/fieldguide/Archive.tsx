import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Tag, useDocumentTitle } from '../../components/ui'
import { TODAY } from '../../data/issues'
import { fmtRange } from '../../lib/format'
import { useAllIssues } from './issues'

export default function Archive() {
  useDocumentTitle('Field Guide archive')
  const issues = useAllIssues()
  const [q, setQ] = useState('')
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const list = issues.filter((i) => {
    if (!words.length) return true
    const hay = [fmtRange(i.start, i.end), ...i.events.map((e) => `${e.title} ${e.org}`), ...i.opportunities.map((o) => `${o.title} ${o.org}`)].join(' ').toLowerCase()
    return words.every((w) => hay.includes(w))
  })
  return (
    <div className="wrap page-pad narrow">
      <p className="crumbs"><Link to="/field-guide">The Field Guide</Link> / Archive</p>
      <h1 className="page-h">Field Guide archive</h1>
      <p className="muted">Every issue, every three weeks. Search by event, opportunity, or organization.</p>
      <div className="field">
        <label htmlFor="arch-q">Search issues</label>
        <input id="arch-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “fellowship” or “SQL”" />
      </div>
      <p className="result-count" aria-live="polite">{list.length} {list.length === 1 ? 'issue' : 'issues'}</p>
      {list.length === 0 ? (
        <div className="empty"><p><strong>No issues mention “{q}”.</strong> Try another word.</p></div>
      ) : (
        <ol className="archive">
          {list.map((i) => {
            const current = i.start <= TODAY && TODAY <= i.end
            const upcoming = i.start > TODAY
            return (
              <li key={i.id}>
                <Link to={`/field-guide/${i.id}`} className="arch-row">
                  <span className="arch-n">No. {i.number}</span>
                  <span className="arch-main">
                    <strong>{fmtRange(i.start, i.end)}</strong>
                    <span className="muted">{[...i.events, ...i.opportunities].slice(0, 3).map((x) => x.title).join(' · ') || 'Empty issue'}</span>
                  </span>
                  <span className="arch-meta">
                    {current && <Tag kind="current">Current issue</Tag>}
                    {upcoming && <Tag kind="Simulated">Sent from studio (simulated)</Tag>}
                    <span className="muted">{i.events.length} events, {i.opportunities.length} opportunities</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
