import { useRef, useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Portrait } from '../../components/Portrait'
import { ConfirmButton, Field, Tag, emailOk, toast, useDocumentTitle } from '../../components/ui'
import { eventById } from '../../data/listings'
import { personById, PEOPLE } from '../../data/people'
import { fmtDate, fmtRange, hostOf } from '../../lib/format'
import { useStore } from '../../store'
import { useAllIssues } from '../fieldguide/issues'

export default function EventDetail() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const e = eventById(id)
  useDocumentTitle(e?.title ?? 'Event')
  const issues = useAllIssues()
  const rsvp = useStore((s) => (id ? s.rsvps[id] : undefined))
  const doRsvp = useStore((s) => s.rsvp)
  const cancel = useStore((s) => s.cancelRsvp)
  const [f, setF] = useState({ name: '', email: '', attendance: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const [justDone, setJustDone] = useState(false)
  const confirmRef = useRef<HTMLDivElement>(null)

  const from = params.get('from')
  const fromIssue = from?.startsWith('/field-guide/') ? issues.find((i) => from.split('?')[0].endsWith(i.id)) : undefined

  if (!e) {
    return <div className="wrap page-pad"><h1 className="page-h">Event not found</h1><Link to="/events">All events</Link></div>
  }
  const host = PEOPLE.find((p) => e.host.startsWith(p.name))
  const hostPerson = host ? personById(host.id) : undefined
  const needsAttendance = e.format === 'Hybrid'

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    const n: Record<string, string> = {}
    if (!f.name.trim()) n.name = 'Enter your name.'
    if (!f.email.trim()) n.email = 'Enter your email so we can send the details.'
    else if (!emailOk(f.email)) n.email = 'That email is missing something. Use a format like name@example.com.'
    if (needsAttendance && !f.attendance) n.attendance = 'Choose in person or virtual.'
    setErr(n)
    if (Object.keys(n).length) {
      document.getElementById(`r-${Object.keys(n)[0]}`)?.focus()
      return
    }
    doRsvp(e.id, { name: f.name.trim(), email: f.email.trim(), attendance: f.attendance || undefined })
    setJustDone(true)
    toast('You’re registered')
    setTimeout(() => confirmRef.current?.focus(), 30)
  }
  const blur = (k: 'name' | 'email') => {
    if (k === 'email' && f.email && !emailOk(f.email)) setErr((x) => ({ ...x, email: 'That email is missing something. Use a format like name@example.com.' }))
    else setErr((x) => { const y = { ...x }; delete y[k]; return y })
  }

  return (
    <div className="event-detail">
      <div className="wrap">
        {fromIssue ? (
          <p className="back-issue"><Link to={from!}>← Back to The Field Guide, {fmtRange(fromIssue.start, fromIssue.end)}</Link></p>
        ) : (
          <p className="crumbs"><Link to="/events">Events</Link> / {e.title}</p>
        )}
        <div className="ed-grid">
          <div className="ed-main">
            <p className="tag-row"><Tag kind={e.label} /> {e.registration.kind === 'external' ? <Tag kind="external">Organizer registration</Tag> : <Tag kind="internal">RSVP on LEAD Connect</Tag>}</p>
            <h1 className="page-h">{e.title}</h1>
            <p className="lead-text">{e.purpose}</p>
            <dl className="facts">
              <div><dt>When</dt><dd>{fmtDate(e.date)}, {e.start}–{e.end} {e.tz === 'CT' ? 'Central Time (CT)' : e.tz === 'ET' ? 'Eastern Time (ET)' : e.tz}</dd></div>
              <div><dt>Format</dt><dd>{e.format}</dd></div>
              <div><dt>Where</dt><dd>{e.location}</dd></div>
              <div><dt>Host</dt><dd>{hostPerson ? <Link to={`/connect/${hostPerson.id}`}>{e.host}</Link> : e.host}</dd></div>
              <div><dt>For</dt><dd>{e.audience}</dd></div>
              <div><dt>Cost</dt><dd>{e.cost}</dd></div>
              <div><dt>Registration</dt><dd>{e.registration.note}</dd></div>
            </dl>
            {hostPerson && (
              <div className="ed-host">
                <Portrait spec={hostPerson.portrait} size={72} />
                <p><strong>Your host: {hostPerson.name}</strong><br />Ask her about {hostPerson.askMeAbout.charAt(0).toLowerCase() + hostPerson.askMeAbout.slice(1)} <Link to={`/connect/${hostPerson.id}`}>Open profile</Link></p>
              </div>
            )}
          </div>
          <aside className="ed-side">
            {e.registration.kind === 'external' ? (
              <div className="ed-box">
                <h2 className="mini-h">Register with the organizer</h2>
                <p>{e.host} handles registration on their site. LEAD Connect doesn’t collect your details for this event.</p>
                <a className="btn wide" href={e.registration.url} target="_blank" rel="noreferrer">Register on organizer site<span className="sr-only"> (opens in a new tab)</span></a>
                <p className="fine">Opens {hostOf(e.registration.url)}. This is a sample link.</p>
              </div>
            ) : rsvp ? (
              <div className="ed-box confirm" role="status" tabIndex={-1} ref={confirmRef}>
                <h2>{justDone ? 'You’re registered.' : 'You’re registered for this event.'}</h2>
                <p>We’ll email {rsvp.email} the {e.format === 'In person' ? 'venue' : 'link'} and a reminder (simulated).{rsvp.attendance ? ` Attending ${rsvp.attendance.toLowerCase()}.` : ''}</p>
                {fromIssue && <Link className="btn wide" to={from!}>Back to The Field Guide</Link>}
                <ConfirmButton label="Cancel RSVP" title="Cancel your RSVP?" body={<p>Your spot will open for someone else.</p>} confirmLabel="Cancel RSVP" onConfirm={() => { cancel(e.id); setJustDone(false); toast('RSVP canceled', 'info') }} className="text-link as-btn" />
              </div>
            ) : (
              <form className="ed-box form" onSubmit={submit} noValidate>
                <h2 className="mini-h">RSVP</h2>
                <Field id="r-name" label="Name" error={err.name}>
                  <input id="r-name" value={f.name} onChange={(x) => { setF({ ...f, name: x.target.value }); if (err.name && x.target.value.trim()) setErr((e) => { const y = { ...e }; delete y.name; return y }) }} onBlur={() => f.name && blur('name')} aria-invalid={!!err.name} aria-describedby={err.name ? 'r-name-err' : undefined} autoComplete="name" />
                </Field>
                <Field id="r-email" label="Email" error={err.email}>
                  <input id="r-email" type="email" value={f.email} onChange={(x) => { setF({ ...f, email: x.target.value }); if (err.email && emailOk(x.target.value)) setErr((e) => { const y = { ...e }; delete y.email; return y }) }} onBlur={() => blur('email')} aria-invalid={!!err.email} aria-describedby={err.email ? 'r-email-err' : undefined} autoComplete="email" />
                </Field>
                {needsAttendance && (
                  <Field id="r-attendance" label="How will you attend?" error={err.attendance}>
                    <select id="r-attendance" value={f.attendance} onChange={(x) => setF({ ...f, attendance: x.target.value })} aria-invalid={!!err.attendance}>
                      <option value="">Choose one</option><option>In person</option><option>Virtual</option>
                    </select>
                  </Field>
                )}
                <button className="btn wide" type="submit">RSVP</button>
                <p className="fine">Demo RSVP. Saved in this browser only.</p>
              </form>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}
