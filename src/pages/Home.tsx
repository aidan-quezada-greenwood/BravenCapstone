import { Link } from 'react-router-dom'
import { CommunityScene } from '../components/Illustrations'
import { Portrait } from '../components/Portrait'
import { IgSlide } from '../components/SocialArt'
import { Tag, useDocumentTitle } from '../components/ui'
import { personById, RENEE_ID } from '../data/people'
import { CURRENT_ISSUE } from '../data/issues'
import { RENEE_EVENT_ID } from '../data/listings'
import { fmtRange, monthShort, dayNum } from '../lib/format'

export default function Home() {
  useDocumentTitle('')
  const renee = personById(RENEE_ID)!
  const issue = CURRENT_ISSUE
  return (
    <>
      <section className="home-hero">
        <div className="wrap home-hero-in">
          <div className="home-hero-copy">
            <p className="home-kicker">For LEAD alumni, current participants, and volunteers</p>
            <h1 className="home-mast">LEAD Connect</h1>
            <p className="home-deck">Find someone to ask, an event to attend, or an opportunity to pursue after the summer ends.</p>
            <div className="row">
              <Link className="btn" to="/connect">Find someone to ask</Link>
              <Link className="btn ghost" to="/summary">See how it works</Link>
            </div>
          </div>
          <CommunityScene className="home-scene" />
        </div>
        <nav className="wrap home-entries" aria-label="Start here">
          <Link to="/connect"><strong>Explore the network</strong><span>Alumni, participants, and volunteers</span></Link>
          <Link to="/field-guide"><strong>Read the Field Guide</strong><span>{fmtRange(issue.start, issue.end)}</span></Link>
          <Link to="/events"><strong>Find an event</strong><span>Next: Mock interview night, Dec 3</span></Link>
          <Link to="/campaign"><strong>See the campaign</strong><span>LEAD Beyond the Summer</span></Link>
        </nav>
      </section>

      <section className="story-spread" aria-labelledby="story-h">
        <div className="wrap story-in">
          <div className="story-art">
            <Portrait spec={renee.portrait} size="100%" shape="arch" title={`Illustrated portrait of ${renee.name}`} />
          </div>
          <div className="story-copy">
            <p className="story-label">Community story · <Tag kind="Fictional" /></p>
            <h2 id="story-h" className="story-quote">“I didn’t know anyone in health data. Now students ask me how I got here.”</h2>
            <p className="story-text">
              {renee.name} ({renee.cohort}) turned a clinic placement into a career as a health data analyst. She offers 30-minute career conversations and résumé reviews,
              and on December 10 she’s hosting a conversation for anyone curious about data or health.
            </p>
            <div className="row">
              <Link className="btn on-dark" to={`/connect/${renee.id}`}>Ask Renée a question</Link>
              <Link className="text-link on-dark" to={`/events/${RENEE_EVENT_ID}`}>RSVP for Dec 10</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="home-issue" aria-labelledby="issue-h">
        <div className="wrap home-issue-in">
          <div>
            <p className="home-kicker">Every three weeks</p>
            <h2 id="issue-h" className="section-h">The Field Guide, {fmtRange(issue.start, issue.end)}</h2>
            <p className="muted">Upcoming events and open opportunities, with the original source for every listing.</p>
            <Link className="btn" to="/field-guide">Read the issue</Link>
          </div>
          <div className="home-issue-lists">
            <div>
              <h3 className="mini-h">Upcoming events</h3>
              <ul className="clean-list">
                {issue.events.slice(0, 3).map((e) => (
                  <li key={e.key}>
                    <span className="date-chip">{monthShort(e.date!)} {dayNum(e.date!)}</span>
                    <span><strong>{e.title}</strong><br /><span className="muted">{e.format}, {e.time} {e.tz}</span></span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mini-h">Open opportunities</h3>
              <ul className="clean-list">
                {issue.opportunities.slice(0, 3).map((o) => (
                  <li key={o.key}>
                    <span><strong>{o.title}</strong><br /><span className="muted">{o.org}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="home-campaign" aria-labelledby="camp-h">
        <div className="wrap home-campaign-in">
          <div className="home-campaign-art">
            <IgSlide index={0} />
            <Tag kind="Sample" />
          </div>
          <div>
            <p className="home-kicker">Campaign · Proposed internship</p>
            <h2 id="camp-h" className="section-h">LEAD Beyond the Summer</h2>
            <p className="lead-text">
              A proposed Marketing & Social Media Intern would interview alumni like Renée, turn their stories into posts, and invite partners to contribute opportunities.
            </p>
            <Link className="btn" to="/campaign">See the campaign</Link>
          </div>
        </div>
      </section>

      <section className="home-staff">
        <div className="wrap row between">
          <p><strong>CAFE staff:</strong> find, review, and publish listings for the next issue.</p>
          <Link className="btn ghost" to="/studio">Open the staff studio</Link>
        </div>
      </section>
    </>
  )
}
