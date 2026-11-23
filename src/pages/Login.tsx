import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../data/auth'
import './Login.css'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!login(email, password)) {
      setError('Incorrect email or password.')
      return
    }

    const from = (location.state as { from?: unknown } | null)?.from
    const destination = typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/'
    navigate(destination, { replace: true })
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

        {/* Login section */}
        <div className="login-section">

          <h2>WELCOME BACK</h2>

          <form onSubmit={handleLogin} className="login-form">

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
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            {/* Password */}
            <div className="login-field">
              <label htmlFor="login-password">PASSWORD</label>

              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            {error && <p className="login-error" role="alert">{error}</p>}

            {/* Login button */}
            <button type="submit" className="login-button">
              LOGIN
            </button>

          </form>

          <Link to="/" className="login-back">BACK TO HOME</Link>

        </div>

      </div>

    </div>
  )
}