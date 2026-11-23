import { createContext, useContext, useState, type ReactNode } from 'react'

const SESSION_KEY = 'photography-demo-session'
const DEMO_EMAIL = 'photographer@example.com'
const DEMO_PASSWORD = 'demo1234'

type AuthContextValue = {
  isAuthenticated: boolean
  login: (email: string, password: string) => boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function setStoredSession(signedIn: boolean) {
  try {
    if (signedIn) sessionStorage.setItem(SESSION_KEY, 'signed-in')
    else sessionStorage.removeItem(SESSION_KEY)
  } catch {
    return
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === 'signed-in'
    } catch {
      return false
    }
  })

  function login(email: string, password: string) {
    if (email.trim().toLowerCase() !== DEMO_EMAIL || password !== DEMO_PASSWORD) return false

    setStoredSession(true)
    setIsAuthenticated(true)
    return true
  }

  function logout() {
    setStoredSession(false)
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}