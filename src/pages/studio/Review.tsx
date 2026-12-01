import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Field, Tag, toast } from '../../components/ui'
import type { StudioItem } from '../../data/studio'
import { fmtStamp } from '../../lib/format'
import { useStore } from '../../store'

const LABEL: Record<StudioItem['status'], string> = { saved: 'Needs review', 'needs-review': 'Edited, needs review', approved: 'Approved', rejected: 'Rejected' }
export const StatusTag = ({ s }: { s: StudioItem['status'] }) => <Tag kind={`st-${s}`}>{LABEL[s]}</Tag>

export default function Review() {
  const items = useStore((s) => s.items)
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState<'open' | 'approved' | 'rejected' | 'all'>('open')
  const list = Object.values(items).filter((i) =>
    filter === 'all' ? true : filter === 'open' ? i.status === 'saved' || i.status === 'needs-review' : i.status === filter,
  )
  const [sticky, setSticky] = useState<string | undefined>()
  // Keep the open item selected after approving or rejecting it, even if the filter no longer lists it.
  const selId = params.get('item') ?? (sticky && items[sticky] ? sticky : list[0]?.id)
  useEffect(() => {
    if (selId && selId !== sticky) setSticky(selId)
  }, [selId, sticky])
  const sel = selId ? items[selId] : undefined

  return (
    <div className="review">
      <div className="review-list">
        <label htmlFor="rv-f" className="sr-only">Show</label>
        <select id="rv-f" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
          <option value="open">Needs review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="all">All saved items</option>
        </select>
        {list.length === 0 ? (
          <div className="empty"><p><strong>Nothing here.</strong> {Object.keys(items).length === 0 ? <>Save a listing from <Link to="/studio">Discover</Link> first.</> : 'Try another filter.'}</p></div>
        ) : (
          <ul>
            {list.map((i) => (
              <li key={i.id}>
                <button className={`rv-row ${i.id === selId ? 'on' : ''}`} aria-current={i.id === selId} onClick={() => { setSticky(i.id); setParams({ item: i.id }, { replace: true }) }}>
                  <strong>{i.title}</strong>
                  <span className="muted">{i.org}</span>
                  <StatusTag s={i.status} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {sel ? <Editor key={sel.id + sel.status} item={sel} /> : <div className="empty"><p>Select an item to review.</p></div>}
    </div>
  )
}

function Editor({ item }: { item: StudioItem }) {
  const update = useStore((s) => s.updateItem)
  const setStatus = useStore((s) => s.setStatus)
  const addToDraft = useStore((s) => s.addToDraft)
  const inDraft = useStore((s) => s.draft.eventIds.includes(item.id) || s.draft.opportunityIds.includes(item.id))
  const [f, setF] = useState(item)
  const [msg, setMsg] = useState('')
  useEffect(() => setF(item), [item])
  const dirty = (['title', 'url', 'org', 'description', 'whoFor', 'deadline', 'kind', 'date', 'time', 'tz', 'format'] as const).some((k) => (f[k] ?? '') !== (item[k] ?? ''))

  const save = () => {
    if (!f.title.trim()) { setMsg('Title can’t be empty.'); return }
    try { new URL(f.url) } catch { setMsg('Enter a full URL starting with https://'); return }
    const r = update(item.id, { title: f.title.trim(), url: f.url.trim(), org: f.org, description: f.description, whoFor: f.whoFor, deadline: f.deadline || null, kind: f.kind, date: f.date, time: f.time, tz: f.tz, format: f.format })
    setMsg(r.reReview ? 'Saved. Because this item was approved, it now needs review again and was taken out of the draft issue.' : 'Changes saved.')
    toast(r.reReview ? 'Edited: needs review again' : 'Changes saved', r.reReview ? 'info' : 'ok')
  }

  return (
    <section className="editor" aria-labelledby="ed-h">
      <header className="editor-head">
        <div>
          <p className="tag-row"><StatusTag s={item.status} /> <Tag kind={item.origin === 'live' ? 'Sourced' : item.origin === 'sample' ? 'Sample' : 'manual'}>{item.origin === 'manual' ? 'Added manually' : undefined}</Tag></p>
          <h2 id="ed-h" className="mini-h">{item.title}</h2>
          <p className="muted">{item.retrievedAt ? `Retrieved ${fmtStamp(item.retrievedAt)}` : 'Added without a search retrieval'} · <a href={item.url} target="_blank" rel="noreferrer">Open original source</a></p>
          {item.approved && <p className="approved-line">Approved as “{item.approved.title}” · <span className="url">{item.approved.url}</span></p>}
          {item.reviewNote && <p className="warn-text">{item.reviewNote}</p>}
        </div>
      </header>
      <div className="two-up">
        <Field id="e-title" label="Title"><input id="e-title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field id="e-org" label="Organization"><input id="e-org" value={f.org} onChange={(e) => setF({ ...f, org: e.target.value })} /></Field>
      </div>
      <Field id="e-url" label="Original URL"><input id="e-url" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} /></Field>
      <div className="two-up">
        <Field id="e-kind" label="Section">
          <select id="e-kind" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as StudioItem['kind'] })}><option value="opportunity">Open opportunities</option><option value="event">Upcoming events</option></select>
        </Field>
        <Field id="e-deadline" label="Deadline (blank if the source doesn’t state one)"><input id="e-deadline" type="date" value={f.deadline ?? ''} onChange={(e) => setF({ ...f, deadline: e.target.value || null })} /></Field>
      </div>
      {f.kind === 'event' && (
        <div className="four-up">
          <Field id="e-date" label="Event date"><input id="e-date" type="date" value={f.date ?? ''} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
          <Field id="e-time" label="Time"><input id="e-time" value={f.time ?? ''} placeholder="6:00–7:00 PM" onChange={(e) => setF({ ...f, time: e.target.value })} /></Field>
          <Field id="e-tz" label="Time zone"><input id="e-tz" value={f.tz ?? ''} placeholder="CT" onChange={(e) => setF({ ...f, tz: e.target.value })} /></Field>
          <Field id="e-fmt" label="Format"><select id="e-fmt" value={f.format ?? ''} onChange={(e) => setF({ ...f, format: e.target.value })}><option value="">Unknown</option><option>Virtual</option><option>In person</option><option>Hybrid</option></select></Field>
        </div>
      )}
      <Field id="e-who" label="Who it’s for (shown in the issue)"><textarea id="e-who" rows={2} value={f.whoFor} onChange={(e) => setF({ ...f, whoFor: e.target.value })} placeholder="Recent graduates interested in…" /></Field>
      <Field id="e-desc" label="Source description"><textarea id="e-desc" rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      {msg && <p className="status-line" role="status">{msg}</p>}
      <div className="editor-actions">
        <button className="btn ghost" onClick={save} disabled={!dirty}>Save edits</button>
        {item.status !== 'approved' && (
          <button className="btn" disabled={dirty} title={dirty ? 'Save edits first' : undefined} onClick={() => { setStatus(item.id, 'approved'); toast('Approved') }}>Approve</button>
        )}
        {item.status !== 'rejected' && (
          <button className="btn danger-ghost" onClick={() => { setStatus(item.id, 'rejected', 'Rejected by staff.'); toast('Rejected', 'info') }}>Reject</button>
        )}
        {item.status === 'approved' && (
          inDraft ? <Link className="btn ghost" to="/studio/issue">In draft issue</Link> : (
            <button className="btn" onClick={() => { const r = addToDraft(item.id); toast(r.ok ? `Added to ${item.kind === 'event' ? 'Upcoming events' : 'Open opportunities'}` : r.reason ?? '', r.ok ? 'ok' : 'error') }}>
              Add to issue
            </button>
          )
        )}
      </div>
      {dirty && item.status !== 'approved' && <p className="fine">Save edits before approving.</p>}
    </section>
  )
}
