import { NavLink, Outlet } from 'react-router-dom'
import { ConfirmButton, toast, useDocumentTitle } from '../../components/ui'
import { useStore } from '../../store'
import { fmtStamp } from '../../lib/format'

const TABS = [
  { to: '/studio', label: 'Discover', end: true },
  { to: '/studio/collections', label: 'Collections' },
  { to: '/studio/watchlist', label: 'Watchlist' },
  { to: '/studio/review', label: 'Review' },
  { to: '/studio/issue', label: 'Issue builder' },
  { to: '/studio/volunteers', label: 'Volunteers' },
]

export default function StudioLayout() {
  useDocumentTitle('Staff studio')
  const verified = useStore((s) => s.liveVerifiedAt)
  const outage = useStore((s) => s.simulateOutage)
  const setOutage = useStore((s) => s.setSimulateOutage)
  const reset = useStore((s) => s.reset)
  const reviewCount = useStore((s) => Object.values(s.items).filter((i) => i.status === 'saved' || i.status === 'needs-review').length)
  const pendingVol = useStore((s) => s.volunteerApps.filter((v) => v.status === 'pending').length)

  return (
    <div className="studio">
      <div className="studio-head">
        <div className="wrap studio-head-in">
          <div>
            <h1 className="studio-h">Newsletter studio</h1>
            <p className="studio-flow">Discover → Save to collection → Review → Add to issue → Preview as member</p>
          </div>
          <p className={`live-status ${verified ? 'ok' : ''}`}>
            {verified ? `Live search verified ${fmtStamp(verified)}` : 'Live search not yet verified in this browser'}
          </p>
        </div>
        <nav className="wrap studio-tabs" aria-label="Studio">
          {TABS.map((t) => (
            <NavLink key={t.to} to={t.to} end={t.end}>
              {t.label}
              {t.label === 'Review' && reviewCount > 0 && <span className="count">{reviewCount}</span>}
              {t.label === 'Volunteers' && pendingVol > 0 && <span className="count">{pendingVol}</span>}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="wrap studio-body">
        <Outlet />
      </div>
      <details className="wrap rehearsal">
        <summary>Rehearsal tools</summary>
        <div className="rehearsal-in">
          <label className="check">
            <input type="checkbox" checked={outage} onChange={(e) => setOutage(e.target.checked)} /> Simulate a live search outage
          </label>
          <ConfirmButton
            label="Reset demo data"
            title="Reset all demo data?"
            body={<p>This clears connections, messages, RSVPs, preferences, collections, the watchlist, drafts, and sent issues in this browser. The seeded Field Guide stays.</p>}
            confirmLabel="Reset everything"
            className="btn danger small"
            onConfirm={() => {
              reset()
              toast('Demo data reset', 'info')
            }}
          />
        </div>
      </details>
    </div>
  )
}
