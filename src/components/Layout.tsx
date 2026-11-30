import { useState, type ReactNode } from 'react'
import { NavLink, Link, useLocation } from 'react-router'
import { House, Images, ShoppingBag, Receipt, LogIn, LogOut, CircleHelp } from 'lucide-react'
import { useAuth } from '../data/auth'
import { getReturnKey } from '../data/returnTo'
import Breadcrumbs from './Breadcrumbs'
import DeletedToast from './DeletedToast'
import HelpDialog from './HelpDialog'
import './Layout.css'

const links = [
  { to: '/', label: 'HOME', icon: House },
  { to: '/collections', label: 'COLLECTIONS', icon: Images },
  { to: '/purchasing', label: 'IMAGES FOR PURCHASE', icon: ShoppingBag },
  { to: '/purchasing/history', label: 'SALES HISTORY', icon: Receipt, photographerOnly: true },
]

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation()
  const { isAuthenticated, logout } = useAuth()
  const [helpOpen, setHelpOpen] = useState(false)

  // Keep the full sidebar on the Home page.
  const isHomePage = location.pathname === '/'

  const fromPurchasing =
    location.pathname.startsWith('/collections/') &&
    getReturnKey(new URLSearchParams(location.search)) !== null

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
          {links.filter((link) => isAuthenticated || !link.photographerOnly).map((link) => {
            const Icon = link.icon

            // Sales History has its own link, so it doesn't also highlight Images for Purchase
            const inSalesHistory =
              link.to === '/purchasing' && location.pathname.startsWith('/purchasing/history')

            // A photo opened from the purchase page highlights Images for Purchase, not Collections
            const highlighted = (isActive: boolean) => {
              if (fromPurchasing && link.to === '/collections') return false
              if (fromPurchasing && link.to === '/purchasing') return true
              return isActive && !inSalesHistory
            }

            return (
              <NavLink
                key={link.to}
                to={link.to === '/purchasing' && !isAuthenticated ? '/purchasing/preview' : link.to}
                end={link.to === '/'}
                title={link.label}
                className={({ isActive }) =>
                  `site-sidebar-link${highlighted(isActive) ? ' site-sidebar-link-active' : ''}`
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

        {/* Help for the current page */}
        <button
          type="button"
          className="site-sidebar-logout site-sidebar-help"
          title="HELP"
          aria-haspopup="dialog"
          onClick={() => setHelpOpen(true)}
        >
          <CircleHelp
            className="site-sidebar-icon"
            size={20}
            strokeWidth={1.5}
          />
          <span className="site-sidebar-label">HELP</span>
        </button>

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

      <DeletedToast />

      {/* Outside the sidebar so the open dialog doesn't keep the sidebar expanded */}
      <HelpDialog
        open={helpOpen}
        pathname={location.pathname}
        isAuthenticated={isAuthenticated}
        onClose={() => setHelpOpen(false)}
      />

    </div>
  )
}