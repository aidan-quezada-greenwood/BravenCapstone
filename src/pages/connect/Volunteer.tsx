import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Field, emailOk, toast, useDocumentTitle } from '../../components/ui'
import { INTERESTS, type Interest } from '../../data/types'
import { useStore } from '../../store'

export default function Volunteer() {
  useDocumentTitle('Apply to volunteer')
  const apply = useStore((s) => s.applyVolunteer)
  const apps = useStore((s) => s.volunteerApps)
  const [f, setF] = useState({ name: '', email: '', title: '', org: '', offer: '' })
  const [ints, setInts] = useState<Interest[]>([])
  const [err, setErr] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (!f.name.trim()) n.name = 'Enter your name.'
    if (!emailOk(f.email)) n.email = 'Enter an email like name@example.com.'
    if (!f.title.trim()) n.title = 'Enter your role or job title.'
    if (f.offer.trim().length < 15) n.offer = 'Describe what you’d offer in at least a short sentence.'
    if (!ints.length) n.ints = 'Choose at least one interest.'
    setErr(n)
    if (Object.keys(n).length) {
      document.getElementById(`v-${Object.keys(n)[0]}`)?.focus()
      return
    }
    apply({ ...f, name: f.name.trim(), interests: ints })
    setDone(true)
    toast('Application sent to staff review (simulated)')
  }
  const mine = apps.at(-1)

  return (
    <div className="wrap page-pad narrow">
      <p className="crumbs"><Link to="/connect">Connect</Link> / Apply to volunteer</p>
      <h1 className="page-h">Apply to volunteer</h1>
      <p className="lead-text">Volunteers offer mock interviews, résumé reviews, or career conversations. CAFE staff review every application before a profile appears in the directory.</p>
      {done && mine ? (
        <div className="confirm" role="status">
          <h2>Application received. Status: {mine.status === 'pending' ? 'waiting for staff review' : mine.status}.</h2>
          <p>Your profile appears in Connect only after a staff member approves it. In this demo, approve it from the staff studio.</p>
          <div className="row"><Link className="btn" to="/studio/volunteers">Open staff review</Link><Link className="btn ghost" to="/connect">Back to Connect</Link></div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="form">
          <Field id="v-name" label="Full name" error={err.name}><input id="v-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-invalid={!!err.name} autoComplete="name" /></Field>
          <Field id="v-email" label="Email" error={err.email}><input id="v-email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} aria-invalid={!!err.email} autoComplete="email" /></Field>
          <div className="two-up">
            <Field id="v-title" label="Role or job title" error={err.title}><input id="v-title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} aria-invalid={!!err.title} /></Field>
            <Field id="v-org" label="Organization (optional)"><input id="v-org" value={f.org} onChange={(e) => setF({ ...f, org: e.target.value })} /></Field>
          </div>
          <Field id="v-offer" label="What would you offer?" hint="For example: two mock interviews a month for data roles." error={err.offer}>
            <textarea id="v-offer" rows={3} value={f.offer} onChange={(e) => setF({ ...f, offer: e.target.value })} aria-invalid={!!err.offer} />
          </Field>
          <fieldset className={`field ${err.ints ? 'has-error' : ''}`}>
            <legend>Interests</legend>
            <div className="checks">
              {INTERESTS.map((i, idx) => (
                <label key={i.id} className="check">
                  <input id={idx === 0 ? 'v-ints' : undefined} type="checkbox" checked={ints.includes(i.id)} onChange={(e) => setInts(e.target.checked ? [...ints, i.id] : ints.filter((x) => x !== i.id))} />
                  {i.label}
                </label>
              ))}
            </div>
            {err.ints && <p className="field-error" role="alert">{err.ints}</p>}
          </fieldset>
          <button className="btn" type="submit">Submit for staff review</button>
        </form>
      )}
    </div>
  )
}
