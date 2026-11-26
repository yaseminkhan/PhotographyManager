import type { ReactNode } from 'react'
import { NavLink, Link, useLocation } from 'react-router'
import { House, Images, ShoppingBag, LogIn, LogOut } from 'lucide-react'
import { useAuth } from '../data/auth'
import Breadcrumbs from './Breadcrumbs'
import './Layout.css'

const links = [
  { to: '/', label: 'HOME', icon: House },
  { to: '/collections', label: 'COLLECTIONS', icon: Images },
  { to: '/purchasing', label: 'IMAGES FOR PURCHASE', icon: ShoppingBag },
]

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation()
  const { isAuthenticated, logout } = useAuth()

  // Keep the full sidebar on the Home page.
  const isHomePage = location.pathname === '/'

  return (
    <div className={`app-shell ${isHomePage ? 'app-shell-home' : 'app-shell-collapsible'}`}>

      {/* Shared sidebar */}
      <aside className="site-sidebar">

        {/* Photographer branding */}
        <div className="site-sidebar-brand">
          <h2>John Doe</h2>
          <p>PHOTOGRAPHY</p>
        </div>

        {/* Navigation */}
        <nav className="site-sidebar-navigation" aria-label="Main navigation">
          {links.map((link) => {
            const Icon = link.icon

            return (
              <NavLink
                key={link.to}
                to={link.to === '/purchasing' && !isAuthenticated ? '/purchasing/preview' : link.to}
                end={link.to === '/'}
                title={link.label}
                className={({ isActive }) =>
                  `site-sidebar-link${isActive ? ' site-sidebar-link-active' : ''}`
                }
              >
                <Icon
                  className="site-sidebar-icon"
                  size={20}
                  strokeWidth={1.5}
                />
                <span className="site-sidebar-label">
                  {link.label}
                </span>
              </NavLink>
            )
          })}
        </nav>

        {/* Login / Logout */}
        <Link
          to={isAuthenticated ? '/' : '/login'}
          onClick={isAuthenticated ? logout : undefined}
          className="site-sidebar-logout"
          title={isAuthenticated ? 'LOGOUT' : 'LOGIN'}
        >
          {isAuthenticated ? (
            <LogOut
              className="site-sidebar-icon"
              size={20}
              strokeWidth={1.5}
            />
          ) : (
            <LogIn
              className="site-sidebar-icon"
              size={20}
              strokeWidth={1.5}
            />
          )}

          <span className="site-sidebar-label">
            {isAuthenticated ? 'LOGOUT' : 'LOGIN'}
          </span>
        </Link>

      </aside>

      {/* Page content */}
      <main className="site-main">

        {/* Breadcrumb navigation */}
        <Breadcrumbs />

        {children}

      </main>

    </div>
  )
}