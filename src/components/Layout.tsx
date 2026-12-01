import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Toasts } from './ui'

const NAV = [
  { to: '/summary', label: 'Summary' },
  { to: '/campaign', label: 'Campaign' },
  { to: '/connect', label: 'Connect' },
  { to: '/events', label: 'Events' },
  { to: '/field-guide', label: 'Field Guide' },
]

export function Layout() {
  const { pathname, hash } = useLocation()
  const [open, setOpen] = useState(false)
  const studio = pathname.startsWith('/studio')

  useEffect(() => {
    setOpen(false)
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView()
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <div className={`shell ${studio ? 'is-studio' : ''}`}>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-head">
        <div className="head-in">
          <Link to="/" className="wordmark" aria-label="LEAD Connect home">
            LEAD <span>Connect</span>
          </Link>
          <button className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((o) => !o)}>
            Menu
          </button>
          <nav id="site-nav" className={`site-nav ${open ? 'open' : ''}`} aria-label="Main">
            <ul>
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to}>{n.label}</NavLink>
                </li>
              ))}
            </ul>
            <NavLink to="/studio" className="studio-link">
              Staff studio
            </NavLink>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-foot">
        <div className="foot-in">
          <p className="foot-word">LEAD Connect</p>
          <p>
            An independent student capstone concept for The CAFE Group’s LEAD community, made for the Braven capstone. It is not an official CAFE Group site.
            People are fictional, social posts are samples, and the Marketing & Social Media Internship is proposed.
          </p>
          <ul className="foot-links">
            <li><Link to="/summary">How it works</Link></li>
            <li><Link to="/field-guide/archive">Field Guide archive</Link></li>
            <li><Link to="/field-guide/preferences">Your preferences</Link></li>
            <li><Link to="/connect/messages">Messages</Link></li>
            <li><Link to="/studio">Staff studio</Link></li>
          </ul>
        </div>
      </footer>
      <Toasts />
    </div>
  )
}
