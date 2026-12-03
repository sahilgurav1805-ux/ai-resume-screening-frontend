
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

      // Normalize role (ADMIN, STUDENT, RECRUITER)
      const normalizedRole = String(role || '')
        .replace(/^ROLE_/, '')
        .toUpperCase()

      if (!token || !normalizedRole) {
        setError(
          'Invalid authentication response received from the server.'
        )
        return
      }

      // Save authentication details
      localStorage.setItem('token', token)
      localStorage.setItem('role', normalizedRole)

      if (name) {
        localStorage.setItem('userName', name)
      }

      // Send normalized role to App.jsx
      if (onLoginSuccess) {
        onLoginSuccess({
          ...response.data,
          role: normalizedRole,
        })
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

      {/* LEFT BRAND SECTION */}
      <aside className="login-left">

        <div className="brand-row">
          <div className="brand-mark">✦</div>
          <span className="brand-name">
            Resume<span>IQ</span>
          </span>
        </div>

        <div className="left-content">

          <div className="eyebrow">
            <span className="eyebrow-dot"></span>
            AI-POWERED RECRUITMENT INTELLIGENCE
          </div>

          <h1>
            Find the right
            <span> talent.</span>
            <br />
            Build the right
            <span> future.</span>
          </h1>

          <p className="lead">
            Smarter resume screening starts here.
            Analyze skills, discover candidate strengths,
            and make more informed hiring decisions.
          </p>

          <div className="highlights">

            <div className="highlight-item">
              <span className="highlight-icon">✦</span>
              <span>AI-powered resume analysis</span>
            </div>

            <div className="highlight-item">
              <span className="highlight-icon">✓</span>
              <span>Intelligent skill matching</span>
            </div>

            <div className="highlight-item">
              <span className="highlight-icon">↗</span>
              <span>Clear candidate insights</span>
            </div>

          </div>
        </div>

        {/* SAMPLE ANALYSIS CARD */}
        <div className="login-preview">

          <div className="preview-header">
            <div>
              <span className="preview-label">SAMPLE ANALYSIS</span>
              <h3>Backend Developer</h3>
            </div>

            <span className="preview-badge">Strong match</span>
          </div>

          <div className="preview-score-row">
            <strong>85%</strong>
            <span>Resume match</span>
          </div>

          <div className="preview-progress">
            <div className="preview-progress-fill"></div>
          </div>

          <div className="preview-footer">
            <span>Java · Spring Boot · SQL</span>
            <span>Sample data</span>
          </div>

        </div>

        <div className="login-footer">
          © {new Date().getFullYear()} ResumeIQ. All rights reserved.
        </div>

      </aside>

      {/* RIGHT LOGIN SECTION */}
      <main className="login-right">

        <div className="login-card">

          <div className="mobile-brand">
            <div className="brand-mark">✦</div>
            <span className="brand-name">
              Resume<span>IQ</span>
            </span>
          </div>

          <div className="card-top">

            <div className="card-icon">✦</div>

            <p className="card-eyebrow">WELCOME BACK</p>

            <h2>Sign in to ResumeIQ</h2>

            <p className="card-subtitle">
              Enter your details to access your workspace.
            </p>

          </div>

          {error && (
            <div className="alert-error" role="alert">
              <span>!</span>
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
                  disabled={loading}
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>

              </div>
            </div>

            <button
              type="submit"
              className="submit-btn"
              disabled={loading}
            >

              {loading ? (
                <>
                  <span className="login-spinner"></span>
                  Signing in...
                </>
              ) : (
                <>
                  Sign in to your account
                  <span>→</span>
                </>
              )}

            </button>

          </form>

          <div className="auth-divider">
            <span>NEW TO RESUMEIQ?</span>
          </div>

          <p className="auth-switch">
            Don't have an account?

            <button
              type="button"
              className="link-btn"
              onClick={() => onSwitchToRegister?.()}
            >
              Create an account
            </button>
          </p>

          <p className="security-note">
            <span>♢</span>
            Secure authentication · Your data stays protected
          </p>

        </div>

      </main>

    </div>
  )
}

export default Login
