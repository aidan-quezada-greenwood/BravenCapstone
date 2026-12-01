import { useState } from 'react'
import { Field, Tag, toast } from '../../components/ui'
import { searchLive } from '../../lib/api'
import { fmtDateYear, fmtStamp } from '../../lib/format'
import { useStore } from '../../store'
import { SaveControls } from './Discover'

export default function Watchlist() {
  const list = useStore((s) => s.watchlist)
  const watch = useStore((s) => s.watch)
  const unwatch = useStore((s) => s.unwatch)
  const record = useStore((s) => s.recordCheck)
  const [f, setF] = useState({ name: '', domain: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState<string | null>(null)

  const check = async (id: string) => {
    const w = useStore.getState().watchlist.find((x) => x.id === id)
    if (!w) return
    setBusy(id)
    try {
      const r = await searchLive(`${w.name} jobs internships fellowships events opportunities`, [w.domain])
      record(id, r.results)
      useStore.getState().recordLive(`site:${w.domain}`, r.results)
      const fresh = useStore.getState().watchlist.find((x) => x.id === id)?.lastResults.filter((x) => x.isNew).length ?? 0
      toast(`${fresh} new ${fresh === 1 ? 'link' : 'links'} on ${w.domain}`)
    } catch (e) {
      record(id, null, e instanceof Error ? e.message : 'Check failed.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      <p className="muted narrow-p">Watch an organization separately from any one listing. “Check for new opportunities” searches only its official domain and marks links you haven’t seen before.</p>
      <form
        className="inline-form two-up"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          const r = watch(f.name, f.domain)
          if (r.ok) { setF({ name: '', domain: '' }); setErr(''); toast('Organization added to watchlist') }
          else setErr(r.reason)
        }}
      >
        <Field id="w-name" label="Organization"><input id="w-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field id="w-domain" label="Official domain" error={err}>
          <div className="search-row">
            <input id="w-domain" value={f.domain} onChange={(e) => setF({ ...f, domain: e.target.value })} placeholder="idealist.org" aria-invalid={!!err} />
            <button className="btn" type="submit">Watch</button>
          </div>
        </Field>
      </form>
      {list.length === 0 ? (
        <div className="empty"><p><strong>No watched organizations.</strong> Add one above, or use “Watch” on a search result.</p></div>
      ) : (
        list.map((w) => (
          <section key={w.id} className="collection" aria-labelledby={`w-${w.id}`}>
            <header className="row between">
              <div>
                <h2 id={`w-${w.id}`} className="mini-h">{w.name} <span className="muted">· {w.domain}</span></h2>
                <p className="muted">{w.lastChecked ? `Last checked ${fmtStamp(w.lastChecked)} · ${w.seenUrls.length} links seen` : 'Not checked yet'}</p>
              </div>
              <div className="row">
                <button className="btn small" onClick={() => check(w.id)} disabled={busy === w.id}>{busy === w.id ? 'Checking…' : 'Check for new opportunities'}</button>
                <button className="text-link as-btn" onClick={() => unwatch(w.id)}>Stop watching</button>
              </div>
            </header>
            {w.lastError && (
              <div className="alert error" role="alert">
                <p><strong>Check failed.</strong> {w.lastError}</p>
                {w.lastChecked && <p>The results below are from the last successful check, {fmtStamp(w.lastChecked)}.</p>}
              </div>
            )}
            {w.lastChecked && w.lastResults.length === 0 && !w.lastError && <p className="muted">No pages found on {w.domain} for opportunities.</p>}
            {w.lastResults.length > 0 && (
              <ol className="results compact">
                {[...w.lastResults].sort((a, b) => Number(b.isNew) - Number(a.isNew)).map((r) => (
                  <li key={r.url} className="result">
                    <div className="result-main">
                      <p className="tag-row">{r.isNew ? <Tag kind="new">New since last check</Tag> : <Tag kind="seen">Seen before</Tag>}</p>
                      <h3 className="result-title">{r.title}</h3>
                      <p className="result-src"><a href={r.url} target="_blank" rel="noreferrer" className="url">{r.url}</a></p>
                      <p className="result-meta"><span className={r.deadline ? '' : 'unknown'}>{r.deadline ? `Deadline ${fmtDateYear(r.deadline)}` : 'Deadline not stated by source'}</span></p>
                    </div>
                    <SaveControls r={r} origin="live" retrievedAt={w.lastChecked} />
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))
      )}
    </div>
  )
}
