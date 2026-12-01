import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ConfirmButton, Field, Tag, toast } from '../../components/ui'
import { fmtStamp } from '../../lib/format'
import { useStore } from '../../store'
import { StatusTag } from './Review'

export default function Collections() {
  const collections = useStore((s) => s.collections)
  const items = useStore((s) => s.items)
  const create = useStore((s) => s.createCollection)
  const remove = useStore((s) => s.removeFromCollection)
  const del = useStore((s) => s.deleteCollection)
  const [name, setName] = useState('')
  const [err, setErr] = useState('')

  return (
    <div>
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault()
          const r = create(name)
          if (r.ok) {
            setName('')
            setErr('')
            toast('Collection created')
          } else setErr(r.reason)
        }}
        noValidate
      >
        <Field id="c-name" label="New collection" error={err}>
          <div className="search-row">
            <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Spring internships" aria-invalid={!!err} />
            <button className="btn" type="submit">Create collection</button>
          </div>
        </Field>
      </form>
      {collections.length === 0 && <div className="empty"><p><strong>No collections.</strong> Create one to start saving listings.</p></div>}
      {collections.map((c) => (
        <section key={c.id} className="collection" aria-labelledby={`col-${c.id}`}>
          <header className="row between">
            <h2 id={`col-${c.id}`} className="mini-h">{c.name} <span className="muted">({c.itemIds.length})</span></h2>
            <ConfirmButton label={`Delete “${c.name}”`} title={`Delete “${c.name}”?`} body={<p>Saved items stay in Review. Only the collection is removed.</p>} confirmLabel="Delete collection" onConfirm={() => del(c.id)} className="text-link as-btn" />
          </header>
          {c.itemIds.length === 0 ? (
            <p className="muted">Nothing saved yet. <Link to="/studio">Search for listings</Link>.</p>
          ) : (
            <ul className="col-items">
              {c.itemIds.map((id) => {
                const it = items[id]
                if (!it) return null
                return (
                  <li key={id}>
                    <div>
                      <strong>{it.title}</strong>
                      <span className="muted"> · {it.org}</span>
                      <br />
                      <a href={it.url} target="_blank" rel="noreferrer" className="url">{it.url}</a>
                      <br />
                      <span className="tag-row">
                        <StatusTag s={it.status} />
                        <Tag kind={it.origin === 'live' ? 'Sourced' : it.origin === 'sample' ? 'Sample' : 'manual'}>{it.origin === 'manual' ? 'Added manually' : undefined}</Tag>
                        <span className="muted">{it.retrievedAt ? `Retrieved ${fmtStamp(it.retrievedAt)}` : 'Not retrieved by search'}</span>
                      </span>
                    </div>
                    <div className="row">
                      <Link className="btn ghost small" to={`/studio/review?item=${id}`}>Review</Link>
                      <button className="text-link as-btn" onClick={() => { remove(c.id, id); toast(`Removed from “${c.name}”`, 'info') }}>Remove</button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      ))}
    </div>
  )
}
