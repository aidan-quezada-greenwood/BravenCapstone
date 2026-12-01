import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { IgSlide, IG_SLIDES } from '../components/SocialArt'
import { Portrait } from '../components/Portrait'
import { CopyButton, Field, Tag, emailOk, toast, useDocumentTitle } from '../components/ui'
import { personById, RENEE_ID } from '../data/people'
import { useStore } from '../store'

const IG_CAPTION = `Meet Renée, LEAD 2021. Her summer placement was a clinic spreadsheet nobody else wanted. Today she's a health data analyst, and she remembers what it was like not to know anyone in the field.

On Dec 10 she's hosting a free virtual career conversation on getting into health data. Find her on LEAD Connect to ask a question or RSVP.

#LEADBeyondTheSummer #LEADConnect`

const LI_POST = `Help tell the stories that keep a community connected.

We're proposing a Marketing & Social Media Internship with LEAD at The CAFE Group: interview alumni, create LinkedIn and Instagram content, support the Field Guide newsletter, and research organizations doing meaningful work. A strong fit for anyone building a marketing portfolio.

Know someone who would enjoy this? Tag them or pass it along.`

const OUTREACH = `Subject: Would you share one opportunity with LEAD alumni?

Hi [first name],

I'm reaching out on behalf of LEAD at The CAFE Group. LEAD alumni are early-career professionals with a background in philanthropy and community work. Many work in [field relevant to the partner].

Every three weeks, our Field Guide shares events and opportunities with them. Would [organization] contribute one of these in the next few months?
  • an open role, fellowship, or internship
  • a speaker for a 45-minute virtual career conversation
  • a volunteer activity alumni could join together

If one fits, reply with a link or a good time to talk. A staff member reviews every listing before it's published.

Thank you,
[Intern name], Marketing & Social Media Intern (proposed role)`

export default function Campaign() {
  useDocumentTitle('Campaign')
  const renee = personById(RENEE_ID)!
  const [slide, setSlide] = useState(0)
  const go = (d: number) => setSlide((s) => (s + d + IG_SLIDES.length) % IG_SLIDES.length)

  return (
    <div className="campaign">
      <header className="camp-hero">
        <div className="wrap camp-hero-in">
          <div>
            <p className="home-kicker">Campaign for the <Tag kind="Proposed" /> Marketing & Social Media Internship</p>
            <h1 className="camp-title">LEAD Beyond the Summer</h1>
          </div>
          <p className="lead-text camp-lede">
            What a proposed intern could make in one season: alumni stories people want to share, posts that point somewhere useful, and invitations partners can say yes to.
          </p>
        </div>
      </header>

      {/* Instagram spotlight */}
      <section className="camp-work" aria-labelledby="ig-h">
        <div className="wrap camp-work-in">
          <div className="ig-frame">
            <div className="ig-chrome">
              <Portrait spec={{ skin: '#14284A', hair: 'buzz', hairColor: '#14284A', top: '#B5502D', bg: '#F7F2E8' }} size={32} />
              <span><strong>leadconnect</strong> <small>Sample account</small></span>
              <Tag kind="Sample" />
            </div>
            <div className="ig-viewport" tabIndex={0} onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }} aria-roledescription="carousel" aria-label="Instagram alumni spotlight, sample">
              <div className="ig-track" style={{ transform: `translateX(-${slide * 100}%)` }}>
                {IG_SLIDES.map((s, i) => (
                  <div key={s.id} className="ig-cell" aria-hidden={i !== slide} aria-roledescription="slide" aria-label={`${i + 1} of ${IG_SLIDES.length}`}>
                    <IgSlide index={i} />
                  </div>
                ))}
              </div>
            </div>
            <div className="ig-controls">
              <button className="ig-nav" onClick={() => go(-1)} aria-label="Previous slide">‹</button>
              <div className="ig-dots" role="group" aria-label="Choose slide">
                {IG_SLIDES.map((s, i) => (
                  <button key={s.id} aria-label={`Slide ${i + 1}`} aria-pressed={i === slide} onClick={() => setSlide(i)} />
                ))}
              </div>
              <button className="ig-nav" onClick={() => go(1)} aria-label="Next slide">›</button>
            </div>
            <p className="ig-live" aria-live="polite">Slide {slide + 1} of {IG_SLIDES.length}</p>
          </div>
          <div className="camp-explain">
            <h2 id="ig-h" className="section-h">Instagram alumni spotlight</h2>
            <p className="tag-row"><Tag kind="Sample" /> Four-slide carousel. Renée is a fictional alum.</p>
            <dl className="camp-dl">
              <dt>Audience</dt><dd>Students and recent alumni curious about data and health careers.</dd>
              <dt>Purpose</dt><dd>One real path, told in her words, ending with a specific invitation.</dd>
              <dt>Next action</dt><dd>Renée’s profile, where anyone can ask her a question or RSVP for Dec 10.</dd>
            </dl>
            <div className="row">
              <Link className="btn" to={`/connect/${renee.id}`}>Open Renée’s profile</Link>
              <CopyButton text={IG_CAPTION} label="Copy caption" />
            </div>
            <details className="caption">
              <summary>Read the caption</summary>
              <p className="pre">{IG_CAPTION}</p>
            </details>
          </div>
        </div>
      </section>

      {/* LinkedIn */}
      <section className="camp-work alt" aria-labelledby="li-h">
        <div className="wrap camp-work-in rev">
          <div className="camp-explain">
            <h2 id="li-h" className="section-h">LinkedIn repost</h2>
            <p className="tag-row"><Tag kind="Sample" /> Recruits for the internship, then invites people to subscribe.</p>
            <dl className="camp-dl">
              <dt>Audience</dt><dd>Alumni and their networks, including people who might apply.</dd>
              <dt>Primary link</dt><dd>The proposed internship details below.</dd>
              <dt>Secondary link</dt><dd>Field Guide signup.</dd>
            </dl>
            <CopyButton text={LI_POST} label="Copy post" />
          </div>
          <article className="li-post" aria-label="Sample LinkedIn post">
            <header className="li-head">
              <span className="li-logo" aria-hidden="true">LC</span>
              <div><strong>LEAD Connect</strong><br /><small>Sample post · reposted by LEAD alumni</small></div>
              <Tag kind="Sample" />
            </header>
            <p className="pre li-body">{LI_POST}</p>
            <div className="li-links">
              <a className="li-card" href="#internship">
                <span className="li-card-art" aria-hidden="true"><IgSlide index={2} /></span>
                <span><strong>Explore the internship and apply</strong><br /><small>Proposed role · details below</small></span>
              </a>
              <Link className="li-secondary" to="/field-guide#subscribe">Sign up for the Field Guide newsletter</Link>
            </div>
            <p className="li-tags">#LEADConnect #TheCAFEGroup #MarketingInternship</p>
          </article>
        </div>
      </section>

      {/* Partner outreach */}
      <section className="camp-work" aria-labelledby="po-h">
        <div className="wrap camp-work-in">
          <article className="email" aria-label="Sample partner outreach email">
            <header className="email-head"><Tag kind="Sample" /> <Tag kind="Simulated">Not sent</Tag> Draft for staff review</header>
            <p className="pre">{OUTREACH}</p>
          </article>
          <div className="camp-explain">
            <h2 id="po-h" className="section-h">Partner outreach</h2>
            <p className="tag-row"><Tag kind="Sample" /> Staff review every message before it goes out.</p>
            <dl className="camp-dl">
              <dt>Audience</dt><dd>Organizations the intern researched whose work aligns with LEAD’s.</dd>
              <dt>The ask</dt><dd>One opportunity, one speaker, or one volunteer activity.</dd>
              <dt>Where it lands</dt><dd>Staff review, then the Field Guide.</dd>
            </dl>
            <div className="row">
              <CopyButton text={OUTREACH} label="Copy message" />
              <Link className="text-link" to="/studio">See staff review</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contribute */}
      <section className="camp-contrib" aria-labelledby="ct-h">
        <div className="wrap">
          <h2 id="ct-h" className="section-h">How the community feeds the campaign</h2>
          <ol className="contrib-list">
            <li><strong>Share a story.</strong> Alumni volunteer for a 20-minute interview. The intern drafts, and the alum approves every word before it posts.</li>
            <li><strong>Give feedback.</strong> Each Field Guide ends with a one-question prompt. The intern summarizes answers for staff every issue.</li>
            <li><strong>Make an introduction.</strong> Anyone can suggest an organization. The intern researches it and drafts outreach for staff.</li>
            <li><strong>Volunteer.</strong> Approved volunteers appear in the hub after staff review.</li>
          </ol>
          <div className="row">
            <Link className="btn ghost" to="/connect/volunteer">Apply to volunteer</Link>
            <Link className="btn ghost" to="/field-guide#feedback">Give Field Guide feedback</Link>
          </div>
        </div>
      </section>

      <Internship />
    </div>
  )
}

function Internship() {
  const saved = useStore((s) => s.internInterest)
  const setInterest = useStore((s) => s.setInternInterest)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('')
  const [err, setErr] = useState<Record<string, string>>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (!name.trim()) n.name = 'Enter your name.'
    if (!emailOk(email)) n.email = 'Enter an email like name@example.com.'
    if (!role) n.role = 'Choose how you’re connected to LEAD.'
    setErr(n)
    if (Object.keys(n).length) {
      document.getElementById(`ii-${Object.keys(n)[0]}`)?.focus()
      return
    }
    setInterest({ name: name.trim(), email: email.trim(), role, at: new Date().toISOString() })
    toast('Interest recorded (demo)')
  }

  return (
    <section className="camp-intern" id="internship" aria-labelledby="in-h">
      <div className="wrap camp-intern-in">
        <div>
          <p className="home-kicker"><Tag kind="Proposed" /> Not an open position</p>
          <h2 id="in-h" className="section-h big">Marketing & Social Media Internship</h2>
          <p className="lead-text">The person who would make everything on this page.</p>
          <h3 className="mini-h">The work</h3>
          <ul className="work-list">
            <li><strong>Social content.</strong> Plan and produce Instagram and LinkedIn posts.</li>
            <li><strong>Alumni storytelling.</strong> Interview alumni and write spotlights they approve.</li>
            <li><strong>Newsletter support.</strong> Draft Field Guide listings for staff review.</li>
            <li><strong>Partner research.</strong> Find organizations aligned with LEAD’s work.</li>
            <li><strong>Staff-reviewed outreach.</strong> Draft invitations; staff approve before anything is sent.</li>
          </ul>
          <h3 className="mini-h">For The CAFE Group to decide</h3>
          <dl className="unconfirmed">
            {['Compensation', 'Hours', 'Location', 'Supervision', 'Eligibility', 'Dates'].map((k) => (
              <div key={k}><dt>{k}</dt><dd>Unconfirmed</dd></div>
            ))}
          </dl>
        </div>
        <div className="intern-form-wrap">
          {saved ? (
            <div className="confirm" role="status">
              <h3>Thanks, {saved.name.split(' ')[0]}. Your interest is recorded.</h3>
              <p>This is a demo. Nothing was sent. If CAFE opens the role, interested people would hear first at {saved.email}.</p>
              <button className="text-link as-btn" onClick={() => setInterest(null)}>Withdraw demo interest</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="form">
              <h3>Express demo interest</h3>
              <p className="muted">Demo only. Nothing is sent.</p>
              <Field id="ii-name" label="Name" error={err.name}>
                <input id="ii-name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!err.name} aria-describedby={err.name ? 'ii-name-err' : undefined} autoComplete="name" />
              </Field>
              <Field id="ii-email" label="Email" error={err.email}>
                <input id="ii-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!err.email} aria-describedby={err.email ? 'ii-email-err' : undefined} autoComplete="email" />
              </Field>
              <Field id="ii-role" label="How are you connected to LEAD?" error={err.role}>
                <select id="ii-role" value={role} onChange={(e) => setRole(e.target.value)} aria-invalid={!!err.role} aria-describedby={err.role ? 'ii-role-err' : undefined}>
                  <option value="">Choose one</option>
                  <option>LEAD alum</option>
                  <option>Current participant</option>
                  <option>Someone who knows LEAD</option>
                </select>
              </Field>
              <button className="btn" type="submit">Express demo interest</button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
