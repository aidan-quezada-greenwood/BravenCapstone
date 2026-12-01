import { Link } from 'react-router-dom'
import { Portrait } from '../../components/Portrait'
import { useDocumentTitle } from '../../components/ui'
import { useStore } from '../../store'
import { useDirectory } from './useDirectory'

export default function Messages() {
  useDocumentTitle('Messages')
  const people = useDirectory()
  const connections = useStore((s) => s.connections)
  const threads = useStore((s) => s.threads)
  const ids = Object.keys(connections).sort((a, b) => {
    const la = threads[a]?.at(-1)?.at ?? connections[a]
    const lb = threads[b]?.at(-1)?.at ?? connections[b]
    return lb.localeCompare(la)
  })
  return (
    <div className="wrap page-pad narrow">
      <p className="crumbs"><Link to="/connect">Connect</Link> / Messages</p>
      <h1 className="page-h">Your conversations</h1>
      <p className="muted">Simulated messages, saved in this browser.</p>
      {ids.length === 0 ? (
        <div className="empty">
          <p><strong>No conversations yet.</strong> Find someone in the network and connect to start one.</p>
          <Link className="btn" to="/connect">Explore the network</Link>
        </div>
      ) : (
        <ul className="inbox">
          {ids.map((id) => {
            const p = people.find((x) => x.id === id)
            if (!p) return null
            const last = threads[id]?.at(-1)
            return (
              <li key={id}>
                <Link to={`/connect/${id}`} className="inbox-row">
                  <Portrait spec={p.portrait} size={56} />
                  <span>
                    <strong>{p.name}</strong>
                    <span className="muted">{last ? `${last.from === 'me' ? 'You: ' : ''}${last.text}` : 'Connected. No messages yet.'}</span>
                  </span>
                  <span className="inbox-open">Open conversation</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
