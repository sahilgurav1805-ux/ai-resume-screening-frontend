import { useState } from 'react'
import api from './api/axiosConfig'
import './Login.css'

  function Login({ onSwitchToRegister, onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !password) {
      setError('Please enter both your email address and password.')
      return
    }

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

if (!emailRegex.test(trimmedEmail)) {
  setError('Please enter a valid email address.')
  return
}

    try {
      setLoading(true)

      const response = await api.post('/api/auth/login', {
        email: trimmedEmail,
        password,
      })

      const { token, role, name } = response.data || {}

      if (!token || !role) {
        setError('Invalid authentication response received from the server.')
        return
      }

      localStorage.setItem('token', token)
      localStorage.setItem('role', role)
      if (name) localStorage.setItem('userName', name)

      if (onLoginSuccess) {
        onLoginSuccess(response.data)
      }
    } catch (err) {
      console.error('Login error:', err)

      const errorMessage =
        typeof err.response?.data === 'string'
          ? err.response.data
          : err.response?.data?.message ||
            'Invalid email or password. Please try again.'

      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      {/* LEFT BRAND PANEL */}
      <aside className="login-left">
        <div className="brand-row">
          <div className="brand-mark">✦</div>
          <span className="brand-name">ResumeAI</span>
        </div>

        <div className="left-content">
          <p className="eyebrow">AI RESUME &amp; SKILL INTELLIGENCE</p>
          <h1>
            Your next career move starts with a <span>clearer resume.</span>
          </h1>
          <p className="lead">
            Compare resumes against real role expectations, spot missing skills
            early, and turn applications into interviews.
          </p>

          <ul className="highlights">
            <li>
              <span className="dot" />
              <span>Instant resume-to-role alignment scoring</span>
            </li>
            <li>
              <span className="dot" />
              <span>Clear breakdown of matched and missing skills</span>
            </li>
            <li>
              <span className="dot" />
              <span>Built for candidates and hiring teams</span>
            </li>
          </ul>
        </div>

        <div className="left-preview">
          <div className="preview-top">
            <div>
              <span className="preview-kicker">SAMPLE MATCH SCORE</span>
              <strong>Backend Engineer — Spring Boot</strong>
            </div>
            <span className="score-pill">85% Match</span>
          </div>
          <div className="meter">
            <div className="meter-fill" />
          </div>
          <div className="preview-meta">
            <span>Strong alignment on Java, SQL &amp; REST APIs</span>
            <span>1 skill gap</span>
          </div>
        </div>
      </aside>

      {/* RIGHT FORM PANEL */}
      <main className="login-right">
        <div className="login-card">
          <div className="mobile-brand">
            <div className="brand-mark">✦</div>
            <span className="brand-name">ResumeAI</span>
          </div>

          <div className="card-top">
            <p className="card-eyebrow">SIGN IN</p>
            <h2>Welcome back</h2>
            <p className="card-subtitle">
              Enter your account details to open your dashboard.
            </p>
          </div>

          {error && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} noValidate>
            <div className="field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="password">Password</label>
                <a
                  href="#forgot"
                  className="link-subtle"
                  onClick={(e) => e.preventDefault()}
                >
                  Forgot password?
                </a>
              </div>

              <div className="input-group">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  className="ghost-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="auth-switch">
            New to ResumeAI?{' '}
            <button
              type="button"
              className="link-btn"
              onClick={() => onSwitchToRegister && onSwitchToRegister()}
            >
              Create an account
            </button>
          </p>
        </div>
      </main>
    </div>
  )
}

export default Login