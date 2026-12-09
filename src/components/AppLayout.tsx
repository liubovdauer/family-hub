import { NavLink, Outlet } from 'react-router-dom'
import type { ReactNode } from 'react'

import '../App.css'

type NavigationItem = {
  label: string
  to: string
  icon: ReactNode
  end?: boolean
}

const navigationItems: NavigationItem[] = [
  {
    label: 'Dashboard',
    to: '/',
    end: true,
    icon: (
      <>
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
      </>
    ),
  },
  {
    label: 'Familienkalender',
    to: '/familienkalender',
    icon: (
      <>
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
        <path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17M8 13h.01M12 13h.01M16 13h.01M8 16.5h.01M12 16.5h.01" />
      </>
    ),
  },
  {
    label: 'Aufgaben',
    to: '/aufgaben',
    icon: (
      <>
        <rect x="4" y="4" width="16" height="17" rx="2.5" />
        <path d="M9 4.5h6M8 11l2 2 5-5M8 17h8" />
      </>
    ),
  },
  {
    label: 'Einkaufsliste',
    to: '/einkaufsliste',
    icon: (
      <>
        <path d="M5 8h14l1 12H4L5 8Z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3M9 13h.01M15 13h.01" />
      </>
    ),
  },
]

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 40 40" fill="none">
        <path
          d="M20 33s-12-7.3-12-16a6.7 6.7 0 0 1 12-4.1A6.7 6.7 0 0 1 32 17c0 8.7-12 16-12 16Z"
          fill="currentColor"
        />
        <circle cx="14.5" cy="18" r="1.6" fill="white" />
        <circle cx="25.5" cy="18" r="1.6" fill="white" />
        <path d="M16.5 23c1.8 2 5.2 2 7 0" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </span>
  )
}

function Sidebar() {
  return (
    <aside className="sidebar">
      <NavLink className="brand-lockup" to="/" aria-label="Family Hub – Dashboard">
        <BrandMark />
        <span className="brand-copy">
          <strong>Family Hub</strong>
          <span>Gemeinsam zuhause</span>
        </span>
      </NavLink>

      <nav className="primary-nav" aria-label="Hauptnavigation">
        <p className="nav-heading">MENÜ</p>
        {navigationItems.map((item) => (
          <NavLink
            className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
            to={item.to}
            end={item.end}
            key={item.label}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {item.icon}
            </svg>
            <span>{item.label}</span>
            <span className="active-indicator" aria-hidden="true" />
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-note">
        <span className="note-sparkle" aria-hidden="true">✦</span>
        <p>Zusammen wird<br />der Alltag leichter.</p>
      </div>
    </aside>
  )
}

function Header() {
  return (
    <header className="topbar">
      <div className="mobile-brand" aria-hidden="true">
        <BrandMark />
      </div>
      <div className="page-title">
        <span className="eyebrow">SCHÖN, DASS IHR DA SEID</span>
        <h1>Family Hub</h1>
      </div>
      <div className="header-decoration" aria-hidden="true">
        <span className="decoration-dot dot-peach" />
        <span className="decoration-dot dot-green" />
        <span className="decoration-dot dot-lilac" />
      </div>
    </header>
  )
}

function AppLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <Header />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
