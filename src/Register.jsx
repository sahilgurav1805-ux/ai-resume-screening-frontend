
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
      password
    }

    try {
      setLoading(true)

      const response = await axios.post(
        `${API_BASE_URL}${endpoint}`,
        requestData
      )

      if (onRegisterSuccess) {
        onRegisterSuccess(response.data)
      }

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

      {/* LEFT PANEL */}
      <aside className="register-left">

        <div className="register-brand-row">
          <div className="register-brand-mark">✦</div>
          <span className="register-brand-name">ResumeAI</span>
        </div>

        <div className="register-left-content">

          <p className="register-eyebrow">
            YOUR CAREER STARTS HERE
          </p>

          <h1>
            Make your next
            <br />
            opportunity
            <br />
            <span>count.</span>
          </h1>

          <p className="register-lead">
            Whether you're building your career or finding
            the right talent, ResumeAI helps you make
            smarter decisions.
          </p>

          <ul className="register-highlights">
            <li>
              <span className="register-dot"></span>
              Create your personal account
            </li>
            <li>
              <span className="register-dot"></span>
              Analyze skills against job requirements
            </li>
            <li>
              <span className="register-dot"></span>
              Get started in just a few steps
            </li>
          </ul>

        </div>

        <div className="register-preview">
          <div className="register-preview-top">
            <div>
              <span>BUILT FOR BETTER MATCHES</span>
              <strong>Your next step begins here.</strong>
            </div>
            <span className="register-preview-icon">✓</span>
          </div>

          <p>
            One account. A clearer path to better opportunities.
          </p>
        </div>

      </aside>

      {/* RIGHT PANEL */}
      <main className="register-right">

        <div className="register-card">

          <div className="register-mobile-brand">
            <div className="register-brand-mark">✦</div>
            <span className="register-brand-name">ResumeAI</span>
          </div>

          <div className="register-card-top">
            <p className="register-card-eyebrow">
              GET STARTED
            </p>

            <h2>Create your account</h2>

            <p className="register-card-subtitle">
              Enter your details to join ResumeAI.
            </p>
          </div>

          {error && (
            <div className="register-alert" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister}>

            <div className="register-field">
              <label htmlFor="reg-name">Full Name</label>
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
              <label htmlFor="reg-email">Email Address</label>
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
              <label htmlFor="reg-role">Account Type</label>
              <select
                id="reg-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                disabled={loading}
              >
                <option value="STUDENT">Student</option>
                <option value="RECRUITER">Recruiter</option>
              </select>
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
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="register-field">
              <label htmlFor="reg-confirm-password">
                Confirm Password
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
              {loading ? 'Creating Account...' : 'Create Account →'}
            </button>

          </form>

          <p className="register-auth-switch">
            Already have an account?{' '}
            <button
              type="button"
              className="register-link-btn"
              onClick={onSwitchToLogin}
            >
              Sign in
            </button>
          </p>

        </div>

      </main>
    </div>
  )
}

export default Register
