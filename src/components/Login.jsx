
import { useState } from 'react'
import {
  ParkingSquare,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ArrowRight
} from 'lucide-react'

import api from '../services/api'

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event) => {
    event.preventDefault()

    setError('')
    setLoading(true)

    try {
      const response = await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password
      })

      const { token, user } = response.data

      if (!token || !user) {
        throw new Error('Invalid login response from server.')
      }

      // Save authentication information
      localStorage.setItem('parkflow_token', token)
      localStorage.setItem('parkflow_user', JSON.stringify(user))

      // Notify the main application
      onLogin(user)

    } catch (err) {
      const message = err.response?.data?.message

      setError(
        message || 'Unable to connect to the server. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand">
          <span className="brand-mark">
            <ParkingSquare size={22} />
          </span>
          <span>Park<span>Flow</span></span>
        </div>

        <div className="login-brand-copy">
          <span className="login-eyebrow">
            PARKING MANAGEMENT PLATFORM
          </span>

          <h1>
            Smarter parking.<br />
            Smoother operations.
          </h1>

          <p>
            Manage parking spaces, register vehicles and keep every
            parking session organized from one place.
          </p>

          <div className="login-feature">
            <span>✓</span> Live parking availability
          </div>

          <div className="login-feature">
            <span>✓</span> Simple vehicle check-in and check-out
          </div>

          <div className="login-feature">
            <span>✓</span> Clear session tracking
          </div>
        </div>

        <div className="login-brand-footer">
          © 2026 ParkFlow · Parking operations made simpler.
        </div>
      </section>

      <section className="login-form-panel">
        <form className="login-card" onSubmit={submit}>
          <div className="login-mobile-brand">
            <span className="brand-mark">
              <ParkingSquare size={20} />
            </span>
            Park<span>Flow</span>
          </div>

          <div className="login-heading">
            <span className="login-icon">
              <LockKeyhole size={20} />
            </span>

            <h2>Attendant sign in</h2>

            <p>
              Enter your account credentials to access the parking dashboard.
            </p>
          </div>

          <label className="login-label">
            Email address

            <span className="login-input-wrap">
              <Mail size={17} />

              <input
                type="email"
                required
                autoComplete="username"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </span>
          </label>

          <label className="login-label">
            Password

            <span className="login-input-wrap">
              <LockKeyhole size={17} />

              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />

              <button
                className="password-toggle"
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword
                  ? <EyeOff size={17} />
                  : <Eye size={17} />
                }
              </button>
            </span>
          </label>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="login-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign in to ParkFlow'}
            {!loading && <ArrowRight size={17} />}
          </button>

          <p className="login-security-note">
            Secure sign-in · Connected to ParkFlow server
          </p>
        </form>
      </section>
    </main>
  )
}
