import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { LogIn, Menu, X } from 'lucide-react'
import { BrandMark } from '../illustrations/Illustrations'
import { useApp } from '../../context/AppContext'
import { ROLE_HOME } from '../../lib/format'

const LINKS = [
  { to: '/how-it-works', label: 'How it works' },
  { to: '/about', label: 'About' },
  { to: '/help', label: 'Help' },
]

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { currentUser } = useApp()
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  return (
    <div className="public-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="public-header">
        <div className="container public-header-inner">
          <Link to="/" className="brand" aria-label="CAMPUSTA home">
            <BrandMark size={36} />
            <strong>CAMPUSTA</strong>
          </Link>
          <nav id="public-nav" className={`public-nav ${menuOpen ? 'open' : ''}`} aria-label="Public navigation">
            {LINKS.map((link) => (
              <NavLink key={link.to} to={link.to}>
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="public-actions">
            {currentUser ? (
              <Link className="btn btn-primary btn-sm" to={ROLE_HOME[currentUser.role] ?? '/'}>
                Open demo
              </Link>
            ) : (
              <Link aria-label="Sign in" className="btn btn-primary btn-sm" to="/login">
                <LogIn size={16} aria-hidden="true" />
                <span className="btn-login-label">Sign in</span>
              </Link>
            )}
            <button
              type="button"
              className="btn btn-icon nav-toggle"
              aria-expanded={menuOpen}
              aria-controls="public-nav"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>
      <main id="main" className="public-main">
        <Outlet />
      </main>
      <footer className="public-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <Link to="/" className="brand" style={{ color: 'var(--white)' }}>
                <BrandMark size={32} />
                <strong>CAMPUSTA</strong>
              </Link>
              <p className="small" style={{ marginTop: 8, maxWidth: '34ch' }}>
                A smart campus maintenance and service reporting prototype for the USPF College of
                Computer Studies, Web Systems and Technologies 2.
              </p>
            </div>
            <div>
              <h4>Explore</h4>
              <Link to="/how-it-works">How it works</Link>
              <Link to="/about">About the project</Link>
              <Link to="/help">Help &amp; FAQ</Link>
            </div>
            <div>
              <h4>Demo access</h4>
              <Link to="/login">Sign in to your account</Link>
              <Link to="/register">Register with a USPF email</Link>
              <Link to="/login">Administrator sign in</Link>
              <span className="badge badge-yellow" style={{ marginTop: 12 }}>
                Sample data only
              </span>
            </div>
          </div>
          <div className="footer-note">
            <span>CAMPUSTA student project prototype — not an official USPF system.</span>
            <span>Frontend demo · No real accounts or campus records</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
