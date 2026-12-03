
import { useState } from 'react'
import axios from 'axios'
import './Register.css'

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8080'

function Register({ onSwitchToLogin, onRegisterSuccess }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('STUDENT')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')

    const trimmedName = fullName.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName || !trimmedEmail) {
      setError('Please enter your full name and email address.')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    const endpoint =
      role === 'RECRUITER'
        ? '/api/auth/register/recruiter'
        : '/api/auth/register'

    const requestData = {
      name: trimmedName,
      email: trimmedEmail,
      password,
    }

    try {
      setLoading(true)

      const baseUrl = API_BASE_URL.replace(/\/$/, '')

      const response = await axios.post(
        `${baseUrl}${endpoint}`,
        requestData
      )

      onRegisterSuccess?.(response.data)
    } catch (err) {
      console.error('Registration error:', err)

      const errorMessage =
        typeof err.response?.data === 'string'
          ? err.response.data
          : err.response?.data?.message ||
            'Registration failed. Please try again.'

      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-page">

      {/* LEFT BRAND SECTION */}
      <aside className="register-left">

        <div className="register-brand-row">
          <div className="register-brand-mark">✦</div>
          <span className="register-brand-name">
            Resume<span>IQ</span>
          </span>
        </div>

        <div className="register-left-content">

          <div className="register-eyebrow">
            <span className="register-eyebrow-dot"></span>
            YOUR NEXT CHAPTER STARTS HERE
          </div>

          <h1>
            Create new
            <span> possibilities.</span>
            <br />
            Discover better
            <span> matches.</span>
          </h1>

          <p className="register-lead">
            Whether you're growing your career or building
            your team, ResumeIQ brings intelligent resume
            screening and skill insights into one workspace.
          </p>

          <div className="register-highlights">
            <div className="register-highlight">
              <span className="register-highlight-icon">✦</span>
              <span>AI-powered resume intelligence</span>
            </div>

            <div className="register-highlight">
              <span className="register-highlight-icon">✓</span>
              <span>Understand skills and job alignment</span>
            </div>

            <div className="register-highlight">
              <span className="register-highlight-icon">↗</span>
              <span>One platform for candidates and recruiters</span>
            </div>
          </div>
        </div>

        <div className="register-preview">
          <div className="register-preview-top">
            <div>
              <span className="register-preview-label">
                YOUR WORKSPACE
              </span>
              <strong>Built around better decisions.</strong>
            </div>

            <span className="register-preview-icon">✓</span>
          </div>

          <p>
            Start with an account. Discover a smarter way
            to evaluate resumes and skills.
          </p>
        </div>

        <div className="register-footer">
          © {new Date().getFullYear()} ResumeIQ. All rights reserved.
        </div>

      </aside>

      {/* RIGHT REGISTER SECTION */}
      <main className="register-right">

        <div className="register-card">

          <div className="register-mobile-brand">
            <div className="register-brand-mark">✦</div>
            <span className="register-brand-name">
              Resume<span>IQ</span>
            </span>
          </div>

          <div className="register-card-top">

            <div className="register-card-icon">✦</div>

            <p className="register-card-eyebrow">
              GET STARTED
            </p>

            <h2>Create your account</h2>

            <p className="register-card-subtitle">
              Set up your ResumeIQ workspace in a few steps.
            </p>

          </div>

          {error && (
            <div className="register-alert" role="alert">
              <span>!</span>
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} noValidate>

            <div className="register-field">
              <label htmlFor="reg-name">Full name</label>

              <input
                id="reg-name"
                type="text"
                placeholder="Enter your full name"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="reg-email">Email address</label>

              <input
                id="reg-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="reg-role">I am joining as</label>

              <select
                id="reg-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                disabled={loading}
              >
                <option value="STUDENT">Student / Candidate</option>
                <option value="RECRUITER">Recruiter</option>
              </select>

              <p className="register-field-hint">
                Choose the account type that best describes you.
              </p>
            </div>

            <div className="register-field">
              <label htmlFor="reg-password">Password</label>

              <div className="register-input-group">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password (min. 6 characters)"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  required
                />

                <button
                  type="button"
                  className="register-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={loading}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="register-field">
              <label htmlFor="reg-confirm-password">
                Confirm password
              </label>

              <input
                id="reg-confirm-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <button
              type="submit"
              className="register-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="register-spinner"></span>
                  Creating account...
                </>
              ) : (
                <>
                  Create your account
                  <span>→</span>
                </>
              )}
            </button>

          </form>

          <div className="register-divider">
            <span>ALREADY REGISTERED?</span>
          </div>

          <p className="register-auth-switch">
            Already have an account?

            <button
              type="button"
              className="register-link-btn"
              onClick={onSwitchToLogin}
            >
              Sign in
            </button>
          </p>

          <p className="register-security-note">
            <span>♢</span>
            Secure registration · Your information stays protected
          </p>

        </div>

      </main>
    </div>
  )
}

export default Register
