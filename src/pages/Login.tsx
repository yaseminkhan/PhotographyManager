import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../data/auth'
import './Login.css'

type Mode = 'login' | 'forgot'

const HEADINGS: Record<Mode, string> = {
  login: 'WELCOME BACK',
  forgot: 'RESET YOUR PASSWORD',
}

// Log in and forgot password share this page; the route picks the mode
export default function Login({ mode = 'login' }: { mode?: Mode }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [resetSentTo, setResetSentTo] = useState('')

  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  // Keep where the visitor was heading when they move between login and reset
  const linkState = location.state

  function goToDestination() {
    const from = (location.state as { from?: unknown } | null)?.from
    const destination = typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/'
    navigate(destination, { replace: true })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (mode === 'forgot') {
      setResetSentTo(email.trim())
      return
    }

    if (!login(email, password)) {
      setError('Incorrect email or password.')
      return
    }
    goToDestination()
  }

  return (
    <div className="login-page">

      <div className="login-container">

        {/* Photographer branding */}
        <div className="login-brand">
          <h1>John Doe</h1>
          <p>PHOTOGRAPHY</p>
        </div>

        {/* Divider */}
        <div className="login-divider"></div>

        <div className="login-section">

          <h2>{HEADINGS[mode]}</h2>

          {mode === 'forgot' && resetSentTo ? (
            // Same message whether or not the email has an account, so it can't be used to look up accounts
            <div className="login-notice" role="status">
              <p>
                If an account exists for <strong>{resetSentTo}</strong>, we've sent it a link to reset
                your password. Check your inbox and spam folder.
              </p>
              <Link to="/login" state={linkState} className="login-button login-button-link">
                BACK TO LOGIN
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="login-form">

              {mode === 'forgot' && (
                <p className="login-hint">
                  Enter the email you log in with and we'll send you a link to choose a new password.
                </p>
              )}

              {/* Email */}
              <div className="login-field">
                <label htmlFor="login-email">EMAIL</label>

                <input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setError('')
                  }}
                />
              </div>

              {/* Password */}
              {mode !== 'forgot' && (
                <div className="login-field">
                  <div className="login-label-row">
                    <label htmlFor="login-password">PASSWORD</label>
                    {mode === 'login' && (
                      <Link to="/forgot-password" state={linkState} className="login-text-link">
                        Forgot password?
                      </Link>
                    )}
                  </div>

                  <input
                    id="login-password"
                    type="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      setError('')
                    }}
                  />
                </div>
              )}

              {error && <p className="login-error" role="alert">{error}</p>}

              <button type="submit" className="login-button">
                {mode === 'login' ? 'LOGIN' : 'SEND RESET LINK'}
              </button>

            </form>
          )}

          {/* Way back from the reset form without sending a link */}
          {mode === 'forgot' && !resetSentTo && (
            <p className="login-switch">
              Remembered it?{' '}
              <Link to="/login" state={linkState} className="login-text-link">Back to login</Link>
            </p>
          )}

          <Link to="/" className="login-back">BACK TO HOME</Link>

        </div>

      </div>

    </div>
  )
}
