import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast, useDocumentTitle } from '../../components/ui'
import { INTERESTS, interestLabel, type Interest } from '../../data/types'
import { useStore } from '../../store'

export default function Preferences() {
  useDocumentTitle('Your preferences')
  const prefs = useStore((s) => s.prefs)
  const setPrefs = useStore((s) => s.setPrefs)
  const [ints, setInts] = useState<Interest[]>(prefs.interests)
  const [subscribed, setSub] = useState(prefs.subscribed)
  const [dir, setDir] = useState(prefs.directoryVisible)
  const [saved, setSaved] = useState(false)

  return (
    <div className="wrap page-pad narrow">
      <p className="crumbs"><Link to="/field-guide">The Field Guide</Link> / Preferences</p>
      <h1 className="page-h">Your preferences</h1>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault()
          setPrefs({ interests: ints, subscribed, directoryVisible: dir })
          setSaved(true)
          toast('Preferences saved')
        }}
      >
        <fieldset className="field">
          <legend>Topics you care about</legend>
          <p className="hint">Your edition moves these to the top. General LEAD news and every listing stay in the issue.</p>
          <div className="checks">
            {INTERESTS.map((i) => (
              <label key={i.id} className="check">
                <input type="checkbox" checked={ints.includes(i.id)} onChange={(e) => { setSaved(false); setInts(e.target.checked ? [...ints, i.id] : ints.filter((x) => x !== i.id)) }} />
                {i.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend>Newsletter</legend>
          <label className="check"><input type="checkbox" checked={subscribed} onChange={(e) => { setSaved(false); setSub(e.target.checked) }} /> Email me the Field Guide every three weeks</label>
        </fieldset>
        <fieldset className="field">
          <legend>Directory</legend>
          <label className="check"><input type="checkbox" checked={dir} onChange={(e) => { setSaved(false); setDir(e.target.checked) }} /> Show my profile in Connect</label>
          <p className="hint">Separate from the newsletter. You can get the Field Guide without being listed, or be listed without getting it.</p>
        </fieldset>
        <button className="btn" type="submit">Save preferences</button>
      </form>
      {saved && (
        <div className="confirm" role="status">
          <h2>Saved.</h2>
          <p>
            Newsletter {prefs.subscribed ? 'on' : 'off'}; directory profile {prefs.directoryVisible ? 'visible' : 'hidden'}.
          </p>
          {prefs.interests.length > 0 ? (
            <ul className="plain">
              {prefs.interests.map((i) => (
                <li key={i}><Link to={`/field-guide?edition=${i}`}>Open the {interestLabel(i)} edition</Link></li>
              ))}
            </ul>
          ) : (
            <p><Link to="/field-guide">Open the issue</Link></p>
          )}
        </div>
      )}
    </div>
  )
}
