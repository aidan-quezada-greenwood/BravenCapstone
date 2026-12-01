import { Link } from 'react-router-dom'
import { Tag, toast } from '../../components/ui'
import { interestLabel } from '../../data/types'
import { fmtStamp } from '../../lib/format'
import { useStore } from '../../store'

export default function Volunteers() {
  const apps = useStore((s) => s.volunteerApps)
  const review = useStore((s) => s.reviewVolunteer)
  return (
    <div>
      <p className="muted narrow-p">Volunteer applications wait here. Only approved volunteers appear in Connect.</p>
      {apps.length === 0 ? (
        <div className="empty"><p><strong>No applications.</strong> Try the member form at <Link to="/connect/volunteer">Apply to volunteer</Link>.</p></div>
      ) : (
        <ul className="col-items">
          {[...apps].reverse().map((a) => (
            <li key={a.id}>
              <div>
                <strong>{a.name}</strong> <span className="muted">· {a.title}{a.org ? `, ${a.org}` : ''}</span><br />
                {a.offer}<br />
                <span className="muted">{a.interests.map(interestLabel).join(', ')} · Submitted {fmtStamp(a.submittedAt)}</span><br />
                <Tag kind={`st-${a.status}`}>{a.status === 'pending' ? 'Waiting for review' : a.status === 'approved' ? 'Approved: in directory' : 'Declined'}</Tag>
              </div>
              <div className="row">
                {a.status !== 'approved' && <button className="btn small" onClick={() => { review(a.id, 'approved'); toast(`${a.name} added to the directory`) }}>Approve</button>}
                {a.status !== 'declined' && <button className="btn danger-ghost small" onClick={() => { review(a.id, 'declined'); toast('Application declined', 'info') }}>Decline</button>}
                {a.status === 'approved' && <Link className="text-link" to={`/connect/${a.id}`}>View profile</Link>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
