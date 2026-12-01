import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Portrait } from '../../components/Portrait'
import { Tag, toast, useDocumentTitle } from '../../components/ui'
import { interestLabel } from '../../data/types'
import { EVENTS } from '../../data/listings'
import { useStore } from '../../store'
import { useDirectory } from './useDirectory'
import { fmtDate } from '../../lib/format'

const REPLIES = [
  'Thanks for reaching out! Happy to help. Does a 20-minute call next Tuesday evening work?',
  'Great question. Short answer: start small and ask lots of questions. Want to talk it through on a quick call?',
]

export default function Profile() {
  const { id } = useParams()
  const people = useDirectory()
  const p = people.find((x) => x.id === id)
  useDocumentTitle(p?.name ?? 'Profile')
  const connectedAt = useStore((s) => (id ? s.connections[id] : undefined))
  const thread = useStore((s) => (id ? s.threads[id] : undefined)) ?? []
  const connect = useStore((s) => s.connect)
  const send = useStore((s) => s.sendMessage)
  const reply = useStore((s) => s.addReply)
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const box = useRef<HTMLTextAreaElement>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  if (!p) {
    return (
      <div className="wrap page-pad">
        <h1 className="page-h">Profile not found</h1>
        <p>This person may not be in the directory yet. <Link to="/connect">Back to Connect</Link></p>
      </div>
    )
  }
  const hosting = EVENTS.filter((e) => e.host.startsWith(p.name))
  const first = p.name.split(' ')[0]

  const doSend = () => {
    if (!text.trim()) {
      setErr('Write a message or choose a conversation starter.')
      box.current?.focus()
      return
    }
    setErr('')
    const firstMsg = thread.length === 0
    send(p.id, text.trim())
    setText('')
    toast(`Message sent to ${first} (simulated)`)
    if (firstMsg) {
      timer.current = window.setTimeout(() => reply(p.id, REPLIES[p.name.length % REPLIES.length]), 1400)
    }
  }

  return (
    <div className="profile">
      <div className="wrap">
        <p className="crumbs"><Link to="/connect">Connect</Link> / {p.name}</p>
        <header className="prof-head">
          <div className="prof-portrait"><Portrait spec={p.portrait} size="100%" shape="arch" title={`Illustrated portrait of ${p.name}`} /></div>
          <div className="prof-id">
            <p className="prof-tags"><Tag kind="Fictional" /> {p.featured && <span className="person-flag">Featured in LEAD Beyond the Summer</span>}</p>
            <h1 className="prof-name">{p.name}</h1>
            <p className="prof-role">{p.role}{p.cohort ? `, ${p.cohort}` : ''}{p.pronouns ? ` · ${p.pronouns}` : ''}</p>
            <p className="prof-job">{p.title}, {p.org} · {p.location}</p>
            <p className="prof-ask"><span>Ask me about</span>{p.askMeAbout}</p>
          </div>
        </header>
        <div className="prof-grid">
          <div className="prof-main">
            <section>
              <h2 className="mini-h">Introduction</h2>
              <p className="prof-intro">{p.intro}</p>
            </section>
            <section className="prof-two">
              <div>
                <h2 className="mini-h">Support offered</h2>
                {p.offers.length ? <ul className="plain">{p.offers.map((o) => <li key={o}>{o}</li>)}</ul> : <p className="muted">None listed.</p>}
              </div>
              <div>
                <h2 className="mini-h">Looking for</h2>
                {p.seeks.length ? <ul className="plain">{p.seeks.map((o) => <li key={o}>{o}</li>)}</ul> : <p className="muted">Nothing right now.</p>}
              </div>
            </section>
            <section className="prof-two">
              <div>
                <h2 className="mini-h">Experience</h2>
                <ul className="plain">{p.experience.map((o) => <li key={o}>{o}</li>)}</ul>
              </div>
              <div>
                <h2 className="mini-h">Professional interests</h2>
                <ul className="plain">{p.interests.map((i) => <li key={i}>{interestLabel(i)}</li>)}</ul>
              </div>
            </section>
            {hosting.length > 0 && (
              <section>
                <h2 className="mini-h">Hosting</h2>
                {hosting.map((e) => (
                  <p key={e.id} className="prof-event">
                    <Link to={`/events/${e.id}`}><strong>{e.title}</strong></Link><br />
                    {fmtDate(e.date)}, {e.start} {e.tz} · {e.format} · {e.cost}
                  </p>
                ))}
              </section>
            )}
          </div>

          <aside className="convo" aria-labelledby="convo-h">
            <h2 id="convo-h" className="convo-h">{connectedAt ? `Your conversation with ${first}` : `Connect with ${first}`}</h2>
            {!connectedAt ? (
              <>
                <p className="muted">Connecting lets you message {first}. Messages in this demo are simulated and stay in this browser.</p>
                <button className="btn wide" onClick={() => { connect(p.id); toast(`Connected with ${first}`); setTimeout(() => box.current?.focus(), 50) }}>
                  Connect with {first}
                </button>
              </>
            ) : (
              <>
                {thread.length > 0 ? (
                  <ol className="thread" aria-label="Messages">
                    {thread.map((m) => (
                      <li key={m.id} className={`msg ${m.from}`}>
                        <span className="sr-only">{m.from === 'me' ? 'You' : first}: </span>
                        {m.text}
                        {m.simulated && <small>Simulated reply</small>}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="muted">You’re connected. Pick a starter or write your own.</p>
                )}
                <fieldset className="starters">
                  <legend>Conversation starters</legend>
                  {p.starters.map((s) => (
                    <button type="button" key={s} className="starter" onClick={() => { setText(s); setErr(''); box.current?.focus() }}>{s}</button>
                  ))}
                </fieldset>
                <div className={`field ${err ? 'has-error' : ''}`}>
                  <label htmlFor="msg">Message</label>
                  <textarea id="msg" ref={box} rows={3} value={text} onChange={(e) => setText(e.target.value)} aria-invalid={!!err} aria-describedby={err ? 'msg-err' : undefined}
                    onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) doSend() }} />
                  {err && <p className="field-error" id="msg-err" role="alert">{err}</p>}
                </div>
                <button className="btn wide" onClick={doSend}>Send message</button>
                <p className="fine">Simulated. Nothing leaves this browser. <Link to="/connect/messages">All messages</Link></p>
              </>
            )}
            {p.supportTypes.includes('Introductions') && <p className="fine">An introduction or referral conversation is not a promise of a referral.</p>}
          </aside>
        </div>
      </div>
    </div>
  )
}
