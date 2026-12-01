import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Field, Tag, toast } from '../../components/ui'
import { SAMPLE_RESULTS, STUDIO_TIPS, domainOf, type SearchOrigin, type SearchResult } from '../../data/studio'
import { searchLive } from '../../lib/api'
import { fmtDateYear, fmtStamp } from '../../lib/format'
import { useStore } from '../../store'

type View =
  | { state: 'idle' }
  | { state: 'loading'; query: string }
  | { state: 'done'; query: string; results: SearchResult[]; origin: SearchOrigin; retrievedAt: string | null; error?: string }

export default function Discover() {
  const lastLive = useStore((s) => s.lastLive)
  const recordLive = useStore((s) => s.recordLive)
  const [q, setQ] = useState('')
  const [qErr, setQErr] = useState('')
  const [view, setView] = useState<View>({ state: 'idle' })

  const run = async (e?: FormEvent) => {
    e?.preventDefault()
    const query = q.trim()
    if (query.length < 3) {
      setQErr('Enter at least three characters, like “paid fellowship 2027”.')
      return
    }
    setQErr('')
    setView({ state: 'loading', query })
    try {
      const r = await searchLive(query)
      recordLive(query, r.results)
      setView({ state: 'done', query, results: r.results, origin: 'live', retrievedAt: r.retrievedAt })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Search failed.'
      const cached = useStore.getState().lastLive
      if (cached) setView({ state: 'done', query, results: cached.results, origin: 'cached', retrievedAt: cached.retrievedAt, error: msg })
      else setView({ state: 'done', query, results: SAMPLE_RESULTS, origin: 'sample', retrievedAt: null, error: msg })
    }
  }

  return (
    <div className="discover">
      <div className="studio-grid">
        <div>
          <form className="search-form" onSubmit={run} role="search" noValidate>
            <Field id="d-q" label="Search the web for opportunities and events" error={qErr} hint={`Example: ${STUDIO_TIPS.sampleQuery}`}>
              <div className="search-row">
                <input id="d-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-invalid={!!qErr} aria-describedby={qErr ? 'd-q-err' : 'd-q-hint'} />
                <button className="btn" type="submit" disabled={view.state === 'loading'}>{view.state === 'loading' ? 'Searching…' : 'Search'}</button>
              </div>
            </Field>
          </form>
          <Results view={view} />
          {view.state === 'idle' && lastLive && (
            <p className="muted">Last live search: “{lastLive.query}”, retrieved {fmtStamp(lastLive.retrievedAt)}.</p>
          )}
        </div>
        <ManualAdd />
      </div>
    </div>
  )
}

function Results({ view }: { view: View }) {
  if (view.state === 'idle') return <div className="empty"><p><strong>Search for a real opportunity to start.</strong> Results show the source organization, original URL, retrieval time, and any deadline the source states.</p></div>
  if (view.state === 'loading') return <p className="loading" role="status">Searching for “{view.query}”…</p>
  return (
    <section aria-live="polite">
      {view.error && (
        <div className="alert error" role="alert">
          <p><strong>Live search failed.</strong> {view.error}</p>
          {view.origin === 'cached' ? (
            <p>Showing your last successful results instead, originally retrieved {fmtStamp(view.retrievedAt)}.</p>
          ) : (
            <p>No earlier live results exist in this browser, so these are <strong>sample results</strong>. They are fictional and can’t be sent as sourced listings.</p>
          )}
        </div>
      )}
      <p className="result-count">
        {view.origin === 'live' && <><Tag kind="Sourced">Live results</Tag> {view.results.length} for “{view.query}”, retrieved {fmtStamp(view.retrievedAt)}</>}
        {view.origin === 'cached' && <><Tag kind="cached">Previously retrieved</Tag> {view.results.length} results</>}
        {view.origin === 'sample' && <><Tag kind="Sample">Sample results</Tag> {view.results.length} fictional results</>}
      </p>
      {view.results.length === 0 ? (
        <div className="empty"><p><strong>No results for “{view.query}”.</strong> Try fewer words, or a broader term like “fellowship” instead of a program name.</p></div>
      ) : (
        <ol className="results">
          {view.results.map((r) => <ResultRow key={r.url} r={r} origin={view.origin} retrievedAt={view.retrievedAt} />)}
        </ol>
      )}
    </section>
  )
}

export function SaveControls({ r, origin, retrievedAt, kind, description }: { r: SearchResult; origin: 'live' | 'manual' | 'sample'; retrievedAt: string | null; kind?: 'event' | 'opportunity'; description?: string }) {
  const collections = useStore((s) => s.collections)
  const save = useStore((s) => s.saveToCollection)
  const [col, setCol] = useState(collections[0]?.id ?? '')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const id = `save-${r.url}`
  return (
    <div className="save-ctl">
      <label htmlFor={id} className="sr-only">Collection for {r.title}</label>
      <select id={id} value={col} onChange={(e) => setCol(e.target.value)}>
        {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <button
        type="button"
        className="btn small"
        onClick={() => {
          const res = save(col, { title: r.title, url: r.url, snippet: description ?? r.snippet, deadline: r.deadline, retrievedAt, origin, kind })
          if (res.ok) {
            const name = collections.find((c) => c.id === col)?.name
            setMsg({ ok: true, text: `Saved to “${name}”` })
            toast(`Saved to “${name}”`)
          } else setMsg({ ok: false, text: res.reason })
        }}
      >
        Save to collection
      </button>
      {msg && <span className={msg.ok ? 'ok-text' : 'warn-text'} role="status">{msg.text}</span>}
    </div>
  )
}

function ResultRow({ r, origin, retrievedAt }: { r: SearchResult; origin: SearchOrigin; retrievedAt: string | null }) {
  const watch = useStore((s) => s.watch)
  const watched = useStore((s) => s.watchlist.some((w) => w.domain === r.domain))
  const [open, setOpen] = useState(false)
  const [desc, setDesc] = useState(r.snippet)
  const [kind, setKind] = useState<'opportunity' | 'event'>('opportunity')
  const itemOrigin = origin === 'sample' ? 'sample' : 'live'
  return (
    <li className="result">
      <div className="result-main">
        <h3 className="result-title">{r.title}</h3>
        <p className="result-src"><strong>{r.domain}</strong> · <a href={r.url} target="_blank" rel="noreferrer" className="url">{r.url}</a></p>
        <p className="result-meta">
          <span>Retrieved {fmtStamp(retrievedAt)}{origin === 'cached' ? ' (earlier search)' : ''}</span>
          <span className={r.deadline ? '' : 'unknown'}>{r.deadline ? `Deadline ${fmtDateYear(r.deadline)} (from source text)` : 'Deadline not stated by source'}</span>
        </p>
        <p className="result-snip">{r.snippet}</p>
        <div className="row">
          <button type="button" className="btn ghost small" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? 'Close inspector' : 'Inspect source'}</button>
          <a className="btn ghost small" href={r.url} target="_blank" rel="noreferrer">Open original source<span className="sr-only"> (new tab)</span></a>
          <button
            type="button"
            className="btn ghost small"
            disabled={watched}
            onClick={() => {
              const name = r.domain.split('.').slice(-2, -1)[0] ?? r.domain
              const res = watch(name.charAt(0).toUpperCase() + name.slice(1), r.domain)
              if (res.ok) toast(`Watching ${r.domain}`)
              else toast(res.reason, 'info')
            }}
          >
            {watched ? `Watching ${r.domain}` : `Watch ${r.domain}`}
          </button>
        </div>
        {open && (
          <div className="inspector">
            <dl className="facts small">
              <div><dt>Source organization</dt><dd>{domainOf(r.url)}</dd></div>
              <div><dt>Original URL</dt><dd><a href={r.url} target="_blank" rel="noreferrer">{r.url}</a></dd></div>
              <div><dt>Retrieved</dt><dd>{fmtStamp(retrievedAt)}</dd></div>
              {r.publishedDate && <div><dt>Published</dt><dd>{r.publishedDate}</dd></div>}
              <div><dt>Data</dt><dd>{origin === 'sample' ? 'Sample, fictional' : origin === 'cached' ? 'Previously retrieved live result' : 'Live result'}</dd></div>
            </dl>
            <Field id={`desc-${r.url}`} label="Description for the issue">
              <textarea id={`desc-${r.url}`} rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} />
            </Field>
            <Field id={`kind-${r.url}`} label="Section">
              <select id={`kind-${r.url}`} value={kind} onChange={(e) => setKind(e.target.value as 'opportunity' | 'event')}>
                <option value="opportunity">Open opportunities</option>
                <option value="event">Upcoming events</option>
              </select>
            </Field>
          </div>
        )}
      </div>
      <SaveControls r={r} origin={itemOrigin} retrievedAt={retrievedAt} kind={kind} description={desc} />
    </li>
  )
}

function ManualAdd() {
  const collections = useStore((s) => s.collections)
  const save = useStore((s) => s.saveToCollection)
  const [f, setF] = useState({ title: '', url: '', org: '', deadline: '', description: '', kind: 'opportunity', col: collections[0]?.id ?? '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (!f.title.trim()) n.title = 'Add a title.'
    try {
      const u = new URL(f.url)
      if (!/^https?:$/.test(u.protocol)) throw new Error()
    } catch {
      n.url = 'Add the full original URL, starting with https://'
    }
    if (!f.org.trim()) n.org = 'Add the source organization.'
    setErr(n)
    if (Object.keys(n).length) return
    const res = save(f.col, { title: f.title.trim(), url: f.url.trim(), snippet: f.description.trim(), deadline: f.deadline || null, retrievedAt: null, origin: 'manual', kind: f.kind as 'event' | 'opportunity', org: f.org.trim() })
    if (res.ok) {
      toast('Listing added to collection')
      setF({ ...f, title: '', url: '', org: '', deadline: '', description: '' })
    } else setErr({ url: res.reason })
  }
  return (
    <aside className="manual">
      <h2 className="mini-h">Add a listing manually</h2>
      <form onSubmit={submit} noValidate>
        <Field id="m-title" label="Title" error={err.title}><input id="m-title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} aria-invalid={!!err.title} /></Field>
        <Field id="m-url" label="Original URL" error={err.url}><input id="m-url" type="url" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} aria-invalid={!!err.url} placeholder="https://" /></Field>
        <Field id="m-org" label="Source organization" error={err.org}><input id="m-org" value={f.org} onChange={(e) => setF({ ...f, org: e.target.value })} aria-invalid={!!err.org} /></Field>
        <Field id="m-deadline" label="Deadline (leave blank if unknown)"><input id="m-deadline" type="date" value={f.deadline} onChange={(e) => setF({ ...f, deadline: e.target.value })} /></Field>
        <Field id="m-kind" label="Section">
          <select id="m-kind" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}><option value="opportunity">Open opportunities</option><option value="event">Upcoming events</option></select>
        </Field>
        <Field id="m-desc" label="Who it’s for"><textarea id="m-desc" rows={2} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
        <Field id="m-col" label="Collection">
          <select id="m-col" value={f.col} onChange={(e) => setF({ ...f, col: e.target.value })}>{collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </Field>
        <button className="btn small" type="submit">Add to collection</button>
      </form>
      <p className="fine">Saved items appear in <Link to="/studio/review">Review</Link>.</p>
    </aside>
  )
}
