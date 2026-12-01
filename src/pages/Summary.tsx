import { useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { IgSlide } from '../components/SocialArt'
import { Portrait } from '../components/Portrait'
import { Tag, useDocumentTitle } from '../components/ui'
import { personById, RENEE_ID } from '../data/people'
import { RENEE_EVENT_ID } from '../data/listings'

const STAGES = [
  {
    n: 1,
    name: 'Marketing internship & outreach',
    short: 'Outreach',
    what: 'A proposed intern interviews alumni, posts their stories on Instagram and LinkedIn, and invites partner organizations to contribute.',
    benefit: 'Every post gives someone a concrete reason to show up.',
    link: { to: '/campaign', label: 'Open the campaign' },
    example: 'The intern interviews Renée and posts her story.',
  },
  {
    n: 2,
    name: 'Networking hub',
    short: 'Hub',
    what: 'Alumni, current participants, and approved volunteers find someone with relevant experience, ask a question, or offer support.',
    benefit: 'The invitation leads to a real person, not a dead end.',
    link: { to: `/connect/${RENEE_ID}`, label: 'Open Renée’s profile' },
    example: 'A student finds Renée and asks about health data.',
  },
  {
    n: 3,
    name: 'Field Guide newsletter',
    short: 'Newsletter',
    what: 'Every three weeks, a curated issue of upcoming events and open opportunities, each with its original source.',
    benefit: 'Accurate, useful issues are how LEAD could earn trust and bring people back.',
    link: { to: '/field-guide', label: 'Open the Field Guide' },
    example: 'The next issue invites members to Renée’s Dec 10 conversation.',
  },
]

export default function Summary() {
  useDocumentTitle('Summary')
  const [sel, setSel] = useState(0)
  const btns = useRef<(HTMLButtonElement | null)[]>([])
  const renee = personById(RENEE_ID)!

  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + STAGES.length) % STAGES.length
      setSel(j)
      btns.current[j]?.focus()
    }
  }

  const art = [
    <div className="sum-art-ig" key="ig"><IgSlide index={0} /></div>,
    <div className="sum-art-profile" key="pr">
      <div className="sum-prof-top">
        <Portrait spec={renee.portrait} size={72} />
        <div>
          <p className="sum-prof-name">{renee.name}</p>
          <p className="muted">{renee.title}, {renee.cohort}</p>
        </div>
      </div>
      <p className="sum-prof-ask"><strong>Ask me about</strong> {renee.askMeAbout}</p>
      <p className="sum-prof-offer">Offers: {renee.offers.slice(0, 2).join('; ')}</p>
      <span className="btn small static">Connect</span>
    </div>,
    <div className="sum-art-fg" key="fg">
      <p className="sum-fg-mast">The Field Guide <span>Dec 1–21</span></p>
      <p className="sum-fg-sec">Upcoming events</p>
      <div className="sum-fg-row"><span className="sum-fg-date">DEC<br /><strong>10</strong></span><span><strong>Career conversation: getting into health data</strong><br />Hosted by Renée Alvarez · Virtual</span><span className="fg-btn static">RSVP</span></div>
      <p className="sum-fg-sec">Open opportunities</p>
      <div className="sum-fg-row"><span><strong>Community Health Data Fellowship</strong><br />Deadline Dec 19, 2026</span><span className="fg-btn static">Source</span></div>
    </div>,
  ]

  return (
    <div className="summary">
      <div className="wrap">
        <header className="sum-head">
          <h1>How LEAD Connect works</h1>
          <p>Outreach draws people in. The hub connects them with someone useful. The Field Guide brings them back every three weeks.</p>
        </header>
        <div className="sum-stages" role="group" aria-label="Pipeline stages">
          {STAGES.map((s, i) => {
            const on = i === sel
            return (
              <section key={s.n} className={`sum-stage ${on ? 'is-on' : ''}`} aria-labelledby={`st-${s.n}`}>
                <button
                  ref={(el) => { btns.current[i] = el }}
                  className="sum-stage-btn"
                  aria-pressed={on}
                  aria-controls={`stp-${s.n}`}
                  onClick={() => setSel(i)}
                  onKeyDown={(e) => onKey(e, i)}
                >
                  <span className="sum-n" aria-hidden="true">{s.n}</span>
                  <span className="sum-name" id={`st-${s.n}`}>{s.name}</span>
                </button>
                <div className="sum-body" id={`stp-${s.n}`}>
                  <p className="sum-what">{s.what}</p>
                  <p className="sum-benefit"><strong>Benefit:</strong> {s.benefit}</p>
                  <div className="sum-show">
                    <div className="sum-art" onClick={() => setSel(i)}>
                      {art[i]}
                    </div>
                    <div>
                      <p className="sum-example">{s.example}</p>
                      <Link className="text-link" to={s.link.to}>{s.link.label}</Link>
                    </div>
                  </div>
                </div>
              </section>
            )
          })}
        </div>
        <p className="sum-foot">
          <Tag kind="Proposed" /> internship · <Tag kind="Sample" /> posts · Renée is a fictional alum ·{' '}
          <Link to={`/events/${RENEE_EVENT_ID}`}>Her Dec 10 event</Link>
        </p>
      </div>
    </div>
  )
}
