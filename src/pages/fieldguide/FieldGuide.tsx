import { useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { FieldGuideIssue } from '../../components/FieldGuideIssue'
import { Field, emailOk, toast, useDocumentTitle } from '../../components/ui'
import { applyEdition, CURRENT_ISSUE } from '../../data/issues'
import { INTERESTS, type Interest } from '../../data/types'
import { fmtRange } from '../../lib/format'
import { useStore } from '../../store'
import { useAllIssues } from './issues'

export default function FieldGuide() {
  const { issueId } = useParams()
  const issues = useAllIssues()
  const [params, setParams] = useSearchParams()
  const base = issueId ? issues.find((i) => i.id === issueId) : CURRENT_ISSUE
  const edition = (params.get('edition') ?? 'general') as Interest | 'general'
  useDocumentTitle(base ? `The Field Guide, ${fmtRange(base.start, base.end)}` : 'Field Guide')

  if (!base) {
    return (
      <div className="wrap page-pad">
        <h1 className="page-h">Issue not found</h1>
        <p><Link to="/field-guide/archive">Browse the archive</Link></p>
      </div>
    )
  }
  const issue = applyEdition(base, edition)
  const returnTo = `/field-guide/${base.id}${edition !== 'general' ? `?edition=${edition}` : ''}`

  return (
    <div className="fg-page">
      <div className="fg-toolbar">
        <div className="wrap fg-toolbar-in">
          <label htmlFor="edition">Edition</label>
          <select id="edition" value={edition} onChange={(e) => {
            const p = new URLSearchParams(params)
            if (e.target.value === 'general') p.delete('edition')
            else p.set('edition', e.target.value)
            setParams(p, { replace: true })
          }}>
            <option value="general">Everyone</option>
            {INTERESTS.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
          </select>
          <span className="fg-toolbar-links">
            <a href={`#op-${base.id}`} className="fg-jump">Opportunities</a>
            <Link to="/field-guide/archive">Archive</Link>
            <Link to="/field-guide/preferences">Preferences</Link>
            <a href="#feedback">Feedback</a>
          </span>
        </div>
      </div>
      <div className="wrap fg-wrap">
        <FieldGuideIssue issue={issue} returnTo={returnTo} />
        <div className="fg-after">
          <Feedback issueId={base.id} />
          <Subscribe />
        </div>
      </div>
    </div>
  )
}

function Feedback({ issueId }: { issueId: string }) {
  const add = useStore((s) => s.addFeedback)
  const mine = useStore((s) => s.feedback.filter((f) => f.issueId === issueId).at(-1))
  const [useful, setUseful] = useState('')
  const [comment, setComment] = useState('')
  const [err, setErr] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!useful) {
      setErr('Choose an answer first.')
      return
    }
    setErr('')
    add({ issueId, useful, comment })
    toast('Thanks. Feedback saved (demo).')
  }
  return (
    <section id="feedback" className="fg-panel" aria-labelledby="fb-h">
      <h2 id="fb-h" className="mini-h">Was this issue useful?</h2>
      {mine ? (
        <p role="status">You answered “{mine.useful}”. Thanks. Staff read every response.</p>
      ) : (
        <form onSubmit={submit} noValidate>
          <fieldset className={`field ${err ? 'has-error' : ''}`}>
            <legend className="sr-only">Was this issue useful?</legend>
            <div className="seg-choice">
              {['Very useful', 'Somewhat', 'Not this time'].map((o) => (
                <label key={o} className={useful === o ? 'on' : ''}>
                  <input type="radio" name="useful" value={o} checked={useful === o} onChange={() => setUseful(o)} />
                  {o}
                </label>
              ))}
            </div>
            {err && <p className="field-error" role="alert">{err}</p>}
          </fieldset>
          <Field id="fb-c" label="What should the next issue include? (optional)">
            <input id="fb-c" value={comment} onChange={(e) => setComment(e.target.value)} />
          </Field>
          <button className="btn small" type="submit">Send feedback</button>
        </form>
      )}
    </section>
  )
}

function Subscribe() {
  const subscribedEmail = useStore((s) => s.subscribedEmail)
  const subscribed = useStore((s) => s.prefs.subscribed)
  const sub = useStore((s) => s.subscribe)
  const [email, setEmail] = useState('')
  const [err, setErr] = useState('')
  return (
    <section id="subscribe" className="fg-panel" aria-labelledby="sub-h">
      <h2 id="sub-h" className="mini-h">Get the Field Guide every three weeks</h2>
      {subscribedEmail && subscribed ? (
        <p role="status">Subscribed as {subscribedEmail} (demo). <Link to="/field-guide/preferences">Change preferences</Link></p>
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            if (!emailOk(email)) {
              setErr('Enter an email like name@example.com.')
              return
            }
            setErr('')
            sub(email.trim())
            toast('Subscribed (demo). No email will be sent.')
          }}
        >
          <Field id="sub-email" label="Email" error={err} hint="Subscribing doesn’t add you to the directory. That’s a separate choice.">
            <input id="sub-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!err} aria-describedby={err ? 'sub-email-err' : 'sub-email-hint'} autoComplete="email" />
          </Field>
          <button className="btn small" type="submit">Subscribe</button>
        </form>
      )}
    </section>
  )
}
