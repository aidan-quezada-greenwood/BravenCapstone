import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Portrait } from '../../components/Portrait'
import { Tag, useDocumentTitle } from '../../components/ui'
import { INTERESTS, interestLabel, type Interest, type SupportType } from '../../data/types'
import { useStore } from '../../store'
import { useDirectory } from './useDirectory'

const ROLES = ['Alum', 'Current participant', 'Approved volunteer'] as const
const SUPPORT: SupportType[] = ['Career conversations', 'Mentoring', 'Mock interviews', 'Résumé review', 'Introductions', 'Looking for advice']

export default function Directory() {
  useDocumentTitle('Connect')
  const people = useDirectory()
  const connections = useStore((s) => s.connections)
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const role = params.get('role') ?? ''
  const interest = (params.get('interest') ?? '') as Interest | ''
  const support = params.get('support') ?? ''
  const [draftQ, setDraftQ] = useState(q)

  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params)
    if (v) p.set(k, v)
    else p.delete(k)
    setParams(p, { replace: true })
  }

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    return people
      .filter((p) => !role || p.role === role)
      .filter((p) => !interest || p.interests.includes(interest))
      .filter((p) => !support || p.supportTypes.includes(support as SupportType))
      .filter((p) => {
        if (!words.length) return true
        const hay = [p.name, p.title, p.org, p.intro, p.askMeAbout, ...p.offers, ...p.seeks, ...p.experience, ...p.interests.map(interestLabel)].join(' ').toLowerCase()
        return words.every((w) => hay.includes(w))
      })
      .sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
  }, [people, q, role, interest, support])

  const filtered = !!(q || role || interest || support)

  return (
    <div className="connect">
      <header className="conn-head">
        <div className="wrap conn-head-in">
          <div>
            <h1 className="page-h">Who could help with your next step?</h1>
            <p className="lead-text">Alumni, current participants, and approved volunteers, and what you can ask each of them. All profiles are fictional.</p>
          </div>
          <div className="conn-head-links">
            <Link className="text-link" to="/connect/messages">Your messages{Object.keys(connections).length ? ` (${Object.keys(connections).length})` : ''}</Link>
            <Link className="text-link" to="/connect/volunteer">Apply to volunteer</Link>
          </div>
        </div>
      </header>
      <div className="wrap">
        <form
          className="conn-filters"
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            set('q', draftQ.trim())
          }}
        >
          <div className="field grow">
            <label htmlFor="dir-q">Search by name, skill, or question</label>
            <div className="search-row">
              <input id="dir-q" type="search" value={draftQ} placeholder="Try “SQL”, “grant”, or “first job offer”" onChange={(e) => { setDraftQ(e.target.value); if (!e.target.value) set('q', '') }} />
              <button className="btn" type="submit">Search</button>
            </div>
          </div>
          <div className="field">
            <label htmlFor="dir-role">Role</label>
            <select id="dir-role" value={role} onChange={(e) => set('role', e.target.value)}>
              <option value="">Everyone</option>
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="dir-int">Career interest</label>
            <select id="dir-int" value={interest} onChange={(e) => set('interest', e.target.value)}>
              <option value="">All interests</option>
              {INTERESTS.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="dir-sup">Support</label>
            <select id="dir-sup" value={support} onChange={(e) => set('support', e.target.value)}>
              <option value="">Any support</option>
              {SUPPORT.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </form>
        <p className="result-count" aria-live="polite">
          {results.length} {results.length === 1 ? 'person' : 'people'}
          {filtered && (
            <button className="text-link as-btn" onClick={() => { setDraftQ(''); setParams({}, { replace: true }) }}>Clear filters</button>
          )}
        </p>
        {results.length === 0 ? (
          <div className="empty">
            <p><strong>No one matches yet.</strong> Try a broader word, or clear a filter.</p>
          </div>
        ) : (
          <ul className="people">
            {results.map((p) => (
              <li key={p.id} className={`person ${p.featured ? 'is-featured' : ''}`}>
                <Link to={`/connect/${p.id}`} className="person-portrait" tabIndex={-1} aria-hidden="true">
                  <Portrait spec={p.portrait} size="100%" shape="arch" />
                </Link>
                <div className="person-body">
                  {p.featured && <p className="person-flag">Featured in LEAD Beyond the Summer</p>}
                  <h2 className="person-name"><Link to={`/connect/${p.id}`}>{p.name}</Link></h2>
                  <p className="person-role">{p.role}{p.cohort ? `, ${p.cohort}` : ''} · {p.title}, {p.org}</p>
                  <p className="person-ask"><span>Ask me about</span> {p.askMeAbout}</p>
                  <p className="person-offer"><strong>{p.role === 'Current participant' ? 'Looking for' : 'Offers'}:</strong> {(p.role === 'Current participant' ? p.seeks : p.offers).join('; ')}</p>
                  <p className="person-tags">{p.interests.map((i) => <span key={i} className="interest">{interestLabel(i)}</span>)}{connections[p.id] && <Tag kind="Connected">Connected</Tag>}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
