import { Link } from 'react-router-dom'
import type { Interest, Issue, IssueItem } from '../data/types'
import { interestLabel } from '../data/types'
import { personById } from '../data/people'
import { fmtRange, monthShort, dayNum, isExternal, hostOf, fmtDateYear } from '../lib/format'
import { FieldGuideBanner } from './Illustrations'
import { Portrait } from './Portrait'
import { useStore } from '../store'
import { Tag } from './ui'

type Props = {
  issue: Issue
  /** Where event links should return to. */
  returnTo?: string
  preview?: boolean
}

/** The single Field Guide renderer, used by the member page, archive, and staff preview. */
export function FieldGuideIssue({ issue, returnTo, preview }: Props) {
  const edition = issue.edition && issue.edition !== 'general' ? issue.edition : null
  const story = personById(issue.storyPersonId)
  return (
    <article className="fg" aria-label={`The Field Guide, ${fmtRange(issue.start, issue.end)}`}>
      <header className="fg-mast">
        <div className="fg-brand">
          <p className="fg-word">LEAD<br />Connect</p>
          <div className="fg-cadence">
            <span className="fg-badge">Every three weeks</span>
            <span className="fg-dates">{fmtRange(issue.start, issue.end)}</span>
          </div>
        </div>
        <div className="fg-titles">
          <h1 className="fg-title">The Field Guide</h1>
          <p className="fg-sub">
            Events and opportunities to move your goals forward.
            {edition && <span className="fg-edition"> {interestLabel(edition)} edition.</span>}
          </p>
        </div>
      </header>
      <FieldGuideBanner className="fg-banner" />

      <div className="fg-cols">
        <section className="fg-sec" aria-labelledby={`ev-${issue.id}`}>
          <h2 className="fg-sec-h" id={`ev-${issue.id}`}><span>Upcoming events</span></h2>
          {issue.events.length === 0 && <p className="fg-empty">No events in this issue yet.</p>}
          <ol className="fg-list">
            {issue.events.map((it) => (
              <EventRow key={it.key} it={it} edition={edition} returnTo={returnTo} preview={preview} />
            ))}
          </ol>
        </section>
        <section className="fg-sec" aria-labelledby={`op-${issue.id}`}>
          <h2 className="fg-sec-h" id={`op-${issue.id}`}><span>Open opportunities</span></h2>
          {issue.opportunities.length === 0 && <p className="fg-empty">No opportunities in this issue yet.</p>}
          <ol className="fg-list">
            {issue.opportunities.map((it) => (
              <OppRow key={it.key} it={it} edition={edition} />
            ))}
          </ol>
        </section>
      </div>

      {(story || issue.note) && (
        <section className="fg-community" aria-label="From the community">
          {story && (
            <div className="fg-story">
              <Portrait spec={story.portrait} size={112} shape="arch" />
              <div>
                <h2 className="fg-story-h">“That spreadsheet turned into my career.”</h2>
                <p>
                  {story.name}, {story.cohort}, hosts this issue’s career conversation. Ask her about {story.askMeAbout.charAt(0).toLowerCase() + story.askMeAbout.slice(1)}
                </p>
                <Link className="fg-link" to={`/connect/${story.id}`}>Open {story.name.split(' ')[0]}’s profile</Link>
              </div>
            </div>
          )}
          {issue.note && (
            <div className="fg-note">
              <h2 className="fg-note-h">LEAD news for everyone</h2>
              <p>{issue.note}</p>
            </div>
          )}
        </section>
      )}
      <footer className="fg-foot">
        <p>
          Issue {issue.number} · {issue.sentAt ? `Sent ${fmtDateYear(issue.sentAt)}` : preview ? 'Draft preview' : 'Not sent'} · Sample listings are fictional and labeled.
          LEAD Connect is an independent student concept.
        </p>
      </footer>
    </article>
  )
}

function ForYou({ it, edition }: { it: IssueItem; edition: Interest | null }) {
  if (!edition || !it.interests.includes(edition)) return null
  return <span className="fg-foryou">For your interests</span>
}

function EventRow({ it, edition, returnTo, preview }: { it: IssueItem; edition: Interest | null; returnTo?: string; preview?: boolean }) {
  const registered = useStore((s) => (it.eventId ? !!s.rsvps[it.eventId] : false))
  const host = personById(it.hostPersonId)
  const href = it.internal && it.eventId ? `/events/${it.eventId}${returnTo ? `?from=${encodeURIComponent(returnTo)}` : ''}` : it.url
  return (
    <li className="fg-row fg-event">
      <p className="fg-date" aria-label={it.date ? fmtDateYear(it.date) : 'Date to be announced'}>
        {it.date ? (<><span>{monthShort(it.date)}</span><strong>{dayNum(it.date).padStart(2, '0')}</strong></>) : <span>TBA</span>}
      </p>
      <div className="fg-body">
        <h3 className="fg-item-title">{it.title}</h3>
        <p className="fg-meta">
          {host ? <Portrait spec={host.portrait} size={22} className="fg-mini" /> : null}
          {it.org}
        </p>
        <p className="fg-meta">
          {[it.format, it.time && `${it.time}${it.tz ? ` ${it.tz}` : ''}`].filter(Boolean).join(', ')}
        </p>
        <div className="fg-tags">{it.featured && <span className="fg-featured">Featured conversation</span>}<Tag kind={it.label} /><ForYou it={it} edition={edition} /></div>
      </div>
      <div className="fg-act">
        {it.internal && it.eventId ? (
          registered && !preview ? (
            <Link className="fg-btn is-done" to={href}>Registered</Link>
          ) : (
            <Link className="fg-btn" to={href}>RSVP</Link>
          )
        ) : it.url ? (
          <a className="fg-btn ghost" href={it.url} target="_blank" rel="noreferrer">
            Register<span className="sr-only"> with the organizer (opens in a new tab)</span>
            <small aria-hidden="true">with organizer</small>
          </a>
        ) : (
          <span className="fg-past">Event passed</span>
        )}
      </div>
    </li>
  )
}

function OppRow({ it, edition }: { it: IssueItem; edition: Interest | null }) {
  const ext = isExternal(it.url)
  return (
    <li className="fg-row fg-opp">
      <div className="fg-body">
        <h3 className="fg-item-title">{it.title}</h3>
        <p className="fg-meta">{it.org}</p>
        <p className={`fg-deadline ${it.deadline ? '' : 'unknown'}`}>
          {it.deadline ? `Deadline ${fmtDateYear(it.deadline)}` : it.label === 'Proposed' ? 'No dates yet. This role is proposed.' : 'Deadline not posted by the source'}
        </p>
        {it.whoFor && <p className="fg-who">{it.whoFor}</p>}
        <div className="fg-tags"><Tag kind={it.label} /><ForYou it={it} edition={edition} /></div>
      </div>
      <div className="fg-act">
        {ext ? (
          <a className="fg-btn" href={it.url} target="_blank" rel="noreferrer">
            Original source<span className="sr-only"> (opens {hostOf(it.url)} in a new tab)</span>
            <small aria-hidden="true">{hostOf(it.url)}</small>
          </a>
        ) : (
          <Link className="fg-btn" to={it.url}>View details</Link>
        )}
      </div>
    </li>
  )
}
