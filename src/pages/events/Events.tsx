import { Link, useSearchParams } from 'react-router-dom'
import { Tag, useDocumentTitle } from '../../components/ui'
import { EVENTS } from '../../data/listings'
import { INTERESTS, type Interest } from '../../data/types'
import { dayNum, fmtDate, monthShort } from '../../lib/format'
import { useStore } from '../../store'
import { TODAY } from '../../data/issues'

const locKey = (loc: string, format: string) => (format === 'Virtual' ? 'Online' : loc.split(/[,(]/)[0].trim())

export default function Events() {
  useDocumentTitle('Events')
  const rsvps = useStore((s) => s.rsvps)
  const [params, setParams] = useSearchParams()
  const interest = (params.get('interest') ?? '') as Interest | ''
  const format = params.get('format') ?? ''
  const where = params.get('where') ?? ''
  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params)
    if (v) p.set(k, v)
    else p.delete(k)
    setParams(p, { replace: true })
  }
  const places = [...new Set(EVENTS.map((e) => locKey(e.location, e.format)))].sort()
  const list = EVENTS.filter((e) => e.date >= TODAY)
    .filter((e) => !interest || e.interests.includes(interest))
    .filter((e) => !format || e.format === format)
    .filter((e) => !where || locKey(e.location, e.format) === where)
    .sort((a, b) => a.date.localeCompare(b.date))

  return (
    <div className="events">
      <header className="ev-head">
        <div className="wrap">
          <h1 className="page-h">Upcoming events</h1>
          <p className="lead-text">Soonest first. RSVP here for LEAD Connect events; partner events register with the organizer.</p>
        </div>
      </header>
      <div className="wrap">
        <div className="conn-filters">
          <div className="field">
            <label htmlFor="ev-int">Interest</label>
            <select id="ev-int" value={interest} onChange={(e) => set('interest', e.target.value)}>
              <option value="">All interests</option>
              {INTERESTS.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="ev-fmt">Format</label>
            <select id="ev-fmt" value={format} onChange={(e) => set('format', e.target.value)}>
              <option value="">Any format</option>
              <option>Virtual</option><option>In person</option><option>Hybrid</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="ev-where">Location</label>
            <select id="ev-where" value={where} onChange={(e) => set('where', e.target.value)}>
              <option value="">Anywhere</option>
              {places.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>
        <p className="result-count" aria-live="polite">{list.length} upcoming {list.length === 1 ? 'event' : 'events'}</p>
        {list.length === 0 ? (
          <div className="empty"><p><strong>No events match.</strong> Try another format or location.</p><button className="text-link as-btn" onClick={() => setParams({})}>Clear filters</button></div>
        ) : (
          <ol className="ev-list">
            {list.map((e) => (
              <li key={e.id} className="ev-row">
                <p className="ev-date"><span>{monthShort(e.date)}</span><strong>{dayNum(e.date)}</strong></p>
                <div className="ev-body">
                  <h2 className="ev-title"><Link to={`/events/${e.id}`}>{e.title}</Link></h2>
                  <p className="ev-meta">{fmtDate(e.date)}, {e.start}–{e.end} {e.tz} · {e.format} · {e.location}</p>
                  <p className="ev-meta">Hosted by {e.host} · For {e.audience.charAt(0).toLowerCase() + e.audience.slice(1)} · {e.cost}</p>
                  <p className="tag-row"><Tag kind={e.label} /> {e.registration.kind === 'external' ? <Tag kind="external">Organizer registration</Tag> : <Tag kind="internal">RSVP on LEAD Connect</Tag>}</p>
                </div>
                <div className="ev-act">
                  {e.registration.kind === 'internal' ? (
                    rsvps[e.id] ? <Link className="btn ghost" to={`/events/${e.id}`}>Registered</Link> : <Link className="btn" to={`/events/${e.id}`}>RSVP</Link>
                  ) : (
                    <Link className="btn ghost" to={`/events/${e.id}`}>Details</Link>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  )
}
