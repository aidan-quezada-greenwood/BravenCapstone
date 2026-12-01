import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { FieldGuideIssue } from '../../components/FieldGuideIssue'
import { ConfirmButton, Field, toast } from '../../components/ui'
import { CURRENT_ISSUE } from '../../data/issues'
import { fmtRange, fmtStamp } from '../../lib/format'
import { buildDraftIssue, useStore } from '../../store'

export function useDraftIssue() {
  const draft = useStore((s) => s.draft)
  const items = useStore((s) => s.items)
  const sent = useStore((s) => s.sent)
  return useMemo(() => buildDraftIssue({ draft, items, sent }, CURRENT_ISSUE.number + 1), [draft, items, sent])
}

export default function IssueBuilder() {
  const draft = useStore((s) => s.draft)
  const items = useStore((s) => s.items)
  const sent = useStore((s) => s.sent)
  const add = useStore((s) => s.addToDraft)
  const remove = useStore((s) => s.removeFromDraft)
  const move = useStore((s) => s.moveInDraft)
  const setNote = useStore((s) => s.setDraftNote)
  const markSent = useStore((s) => s.markSent)
  const issue = useDraftIssue()
  const approved = Object.values(items).filter((i) => i.status === 'approved' && !draft.eventIds.includes(i.id) && !draft.opportunityIds.includes(i.id))
  const sentThis = sent.find((s) => s.id === issue.id)
  const total = issue.events.length + issue.opportunities.length

  const Section = ({ kind, ids }: { kind: 'event' | 'opportunity'; ids: string[] }) => (
    <section className="ib-sec">
      <h3 className="fg-sec-h small"><span>{kind === 'event' ? 'Upcoming events' : 'Open opportunities'}</span></h3>
      {ids.length === 0 ? <p className="muted">Empty. Add approved {kind === 'event' ? 'events' : 'opportunities'} below.</p> : (
        <ol className="ib-list">
          {ids.map((id, i) => {
            const it = items[id]
            if (!it) return null
            return (
              <li key={id}>
                <span><strong>{it.approved?.title ?? it.title}</strong><br /><span className="url">{it.approved?.url ?? it.url}</span></span>
                <span className="row">
                  <button className="btn ghost small" onClick={() => move(id, -1)} disabled={i === 0} aria-label={`Move ${it.title} up`}>Up</button>
                  <button className="btn ghost small" onClick={() => move(id, 1)} disabled={i === ids.length - 1} aria-label={`Move ${it.title} down`}>Down</button>
                  <button className="text-link as-btn" onClick={() => remove(id)}>Remove</button>
                </span>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )

  return (
    <div className="builder">
      <div className="builder-cols">
        <div>
          <h2 className="mini-h">Draft: The Field Guide, {fmtRange(draft.start, draft.end)}</h2>
          <p className="muted">Issue {issue.number}. Only approved items can be added. Titles and URLs carry through exactly as approved.</p>
          <Section kind="event" ids={draft.eventIds} />
          <Section kind="opportunity" ids={draft.opportunityIds} />
          <Field id="ib-note" label="LEAD news for everyone (optional)"><textarea id="ib-note" rows={2} value={draft.note} onChange={(e) => setNote(e.target.value)} /></Field>
        </div>
        <aside className="builder-side">
          <h2 className="mini-h">Approved, not in this issue</h2>
          {approved.length === 0 ? <p className="muted">Nothing waiting. Approve items in <Link to="/studio/review">Review</Link>.</p> : (
            <ul className="col-items">
              {approved.map((it) => (
                <li key={it.id}>
                  <span><strong>{it.title}</strong><br /><span className="muted">{it.kind === 'event' ? 'Upcoming events' : 'Open opportunities'}</span></span>
                  <button className="btn small" onClick={() => { const r = add(it.id); if (!r.ok) toast(r.reason ?? '', 'error') }}>Add to issue</button>
                </li>
              ))}
            </ul>
          )}
          <div className="builder-actions">
            <Link className="btn wide" to="/studio/preview">Preview as member</Link>
            {sentThis ? (
              <p className="status-line" role="status">Sent {fmtStamp(sentThis.sentAt)} (simulated). That snapshot is frozen; edits here change only the draft. <Link to={`/field-guide/${sentThis.id}`}>View sent issue</Link></p>
            ) : (
              <ConfirmButton
                label="Send issue (simulated)"
                title="Send this issue?"
                body={<p>Simulated: no email is sent. The issue is saved as a frozen snapshot in the archive. It has {issue.events.length} events and {issue.opportunities.length} opportunities.</p>}
                confirmLabel="Send (simulated)"
                className="btn ghost wide"
                onConfirm={() => {
                  if (total === 0) { toast('Add at least one approved item first', 'error'); return }
                  markSent({ ...issue, sentAt: new Date().toISOString() })
                  toast('Issue sent (simulated) and saved to the archive')
                }}
              />
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

export function StudioPreview() {
  const issue = useDraftIssue()
  return (
    <div>
      <div className="preview-bar">
        <p><strong>Preview as member.</strong> This uses the same Field Guide component members see.</p>
        <Link className="btn ghost small" to="/studio/issue">Back to issue builder</Link>
      </div>
      <FieldGuideIssue issue={issue} preview returnTo="/studio/preview" />
    </div>
  )
}
