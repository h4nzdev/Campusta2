import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, LogOut, Menu, Phone, Settings, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { bottomNavForRole, navForRole } from '../../features/auth/navConfig'
import { ROLE_HOME, ROLE_LABELS } from '../../lib/format'
import { Avatar } from '../ui/Avatar'
import { BrandMark } from '../illustrations/Illustrations'
import { RouteFade } from './RouteFade'
import { RoleSwitcher } from './RoleSwitcher'
import { useAutoDeviceAlerts } from '../../features/pwa/useAutoDeviceAlerts'
import { CallProvider, useCall } from '../../features/calls/CallContext'
import { CallOverlay } from '../../features/calls/CallOverlay'

function NavList({ items, unreadCount, onNavigate }) {
  return (
    <nav className="sidebar-nav" aria-label="Main navigation">
      {items.map((item, index) =>
        item.section ? (
          <span className="nav-section" key={`section-${item.section}-${index}`}>
            {item.section}
          </span>
        ) : (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={onNavigate}
          >
            <item.icon size={17} aria-hidden="true" />
            <span>{item.label}</span>
            {item.badge && unreadCount > 0 ? <span className="nav-badge">{unreadCount}</span> : null}
          </NavLink>
        ),
      )}
    </nav>
  )
}

function SidebarContent({ role, items, unreadCount, currentUser, onNavigate }) {
  const { notify } = useApp()
  const navigate = useNavigate()
  const { signOut } = useApp()

  const handleSignOut = async () => {
    await signOut()
    notify('Signed out.', 'info')
    navigate('/')
  }

  return (
    <>
      <Link to={ROLE_HOME[role]} className="sidebar-brand" onClick={onNavigate}>
        <BrandMark size={34} />
        <span className="brand-text">
          <span className="brand-name">CAMPUSTA</span>
          <span className="brand-sub">Campus Service</span>
        </span>
      </Link>
      <span className="sidebar-role">
        {role === 'admin' ? 'Demo role: ' : 'Role: '}
        {ROLE_LABELS[role]}
      </span>
      <NavList items={items} unreadCount={unreadCount} onNavigate={onNavigate} />
      <div className="sidebar-foot">
        <div className="sidebar-user">
          <Avatar user={currentUser} size="sm" />
          <div style={{ minWidth: 0 }}>
            <div className="sidebar-user-name">{currentUser?.name}</div>
            <div className="sidebar-user-role">
              {ROLE_LABELS[role]}
              {role === 'admin' ? ' · demo' : ''}
            </div>
          </div>
        </div>
        <button type="button" className="btn btn-sm btn-block" onClick={handleSignOut}>
          <LogOut size={15} aria-hidden="true" />
          Sign out
        </button>
      </div>
    </>
  )
}

function AppLayoutShell() {
  const { currentUser, unreadCount } = useApp()
  const { canUseCalls, onlineUsers } = useCall()
  const location = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const role = currentUser?.role ?? 'student'
  // Reporters are the ones who need ticket alerts on their phone.
  useAutoDeviceAlerts(role === 'student' || role === 'faculty')
  const items = navForRole(role)
  const bottomItems = bottomNavForRole(role)
  const notificationsPath = `${ROLE_HOME[role]}/notifications`
  const onlinePeersCount = canUseCalls
    ? Array.from(onlineUsers.values()).filter((p) => p.userId !== currentUser?.id).length
    : 0

  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!drawerOpen) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [drawerOpen])

  const flatItems = items.filter((item) => item.to)
  const activeItem =
    [...flatItems]
      .sort((a, b) => b.to.length - a.to.length)
      .find((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)) ??
    flatItems[0]

  return (
    <div className="app-shell">
      <a href="#app-main" className="skip-link">
        Skip to content
      </a>

      <aside className="sidebar">
        <SidebarContent
          role={role}
          items={items}
          unreadCount={unreadCount}
          currentUser={currentUser}
          onNavigate={() => {}}
        />
      </aside>

      <div className="main-col">
        <header className="topbar">
          <button
            type="button"
            className="btn btn-icon menu-toggle"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
          >
            <Menu size={18} />
          </button>
          <span className="topbar-title">{activeItem?.label ?? 'CAMPUSTA'}</span>
          <div className="topbar-actions">
            <div className="role-switcher-wrap">
              <RoleSwitcher />
            </div>
            {canUseCalls ? (
              <Link
                to={`${ROLE_HOME[role]}/calls`}
                className="btn btn-icon"
                aria-label={`Calls${onlinePeersCount ? `, ${onlinePeersCount} online` : ''}`}
                title="Voice & video calls"
              >
                <Phone size={18} />
                {onlinePeersCount > 0 ? <span className="online-dot-badge" aria-hidden="true" /> : null}
              </Link>
            ) : null}
            <Link
              to={notificationsPath}
              className="btn btn-icon"
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
            >
              <Bell size={18} />
              {unreadCount > 0 ? <span className="notif-dot" aria-hidden="true" /> : null}
            </Link>
            <Link
              to={`${ROLE_HOME[role]}/settings`}
              className="btn btn-icon"
              aria-label="Profile and settings"
            >
              <Settings size={18} />
            </Link>
            <Link to={`${ROLE_HOME[role]}/settings`} className="user-menu" aria-label="Open profile">
              <Avatar user={currentUser} size="sm" />
              <span className="user-menu-text">
                <span className="small strong" style={{ display: 'block', color: 'var(--navy)' }}>
                  {currentUser?.name}
                </span>
                <span className="small">{ROLE_LABELS[role]}</span>
              </span>
            </Link>
          </div>
        </header>

        <main id="app-main" className="content">
          <RouteFade>
            <Outlet />
          </RouteFade>
        </main>
      </div>

      <div className={`mobile-drawer ${drawerOpen ? 'open' : ''}`} role="presentation">
        <button
          type="button"
          className="drawer-scrim"
          aria-label="Close navigation menu"
          onClick={() => setDrawerOpen(false)}
        />
        <div className="drawer-panel" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button
            type="button"
            className="icon-btn drawer-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
          <SidebarContent
            role={role}
            items={items}
            unreadCount={unreadCount}
            currentUser={currentUser}
            onNavigate={() => setDrawerOpen(false)}
          />
        </div>
      </div>

      <nav className="bottom-nav" aria-label="Quick navigation">
        <ul>
          {bottomItems.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.end} className={({ isActive }) => (isActive ? 'active' : '')}>
                <span style={{ position: 'relative', display: 'inline-flex' }}>
                  <item.icon size={20} aria-hidden="true" />
                  {item.badge && unreadCount > 0 ? <span className="notif-dot" aria-hidden="true" /> : null}
                </span>
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <CallOverlay />
    </div>
  )
}

export function AppLayout() {
  return (
    <CallProvider>
      <AppLayoutShell />
    </CallProvider>
  )
}
