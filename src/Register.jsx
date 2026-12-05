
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

  const passwordRules = [
    {
      label: 'At least 8 characters',
      valid: password.length >= 8 && password.length <= 64,
    },
    {
      label: 'One uppercase letter (A-Z)',
      valid: /[A-Z]/.test(password),
    },
    {
      label: 'One lowercase letter (a-z)',
      valid: /[a-z]/.test(password),
    },
    {
      label: 'One number (0-9)',
      valid: /\d/.test(password),
    },
    {
      label: 'One special character (@#$%^&+=!)',
      valid: /[@#$%^&+=!]/.test(password),
    },
    {
      label: 'No spaces',
      valid: !/\s/.test(password),
    },
  ]

  const isPasswordValid = passwordRules.every(rule => rule.valid)
  const passwordsMatch =
    password.length > 0 && password === confirmPassword

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')

    const trimmedName = fullName.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName || !trimmedEmail) {
      setError('Please enter your full name and email address.')
      return
    }

    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    if (!isPasswordValid) {
      setError('Please satisfy all password requirements.')
      return
    }

    if (!passwordsMatch) {
      setError('Passwords do not match.')
      return
    }

    const endpoint =
      role === 'RECRUITER'
        ? '/api/auth/register/recruiter'
        : '/api/auth/register'

    const baseUrl = API_BASE_URL.replace(/\/+$/, '')

    const requestData = {
      name: trimmedName,
      email: trimmedEmail,
      password,
    }

    try {
      setLoading(true)

      const response = await axios.post(
        `${baseUrl}${endpoint}`,
        requestData
      )

      onRegisterSuccess?.(response.data)
    } catch (err) {
      const responseData = err.response?.data

      let message = 'Registration failed. Please try again.'

      if (typeof responseData === 'string') {
        message = responseData
      } else if (responseData) {
        message =
          responseData.password ||
          responseData.email ||
          responseData.name ||
          responseData.error ||
          responseData.message ||
          message
      }

      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-page">

      {/* LEFT PANEL */}
      <section className="register-left">

        <div className="register-brand-row">
          <div className="register-brand-mark">R</div>
          <span className="register-brand-name">ResumeIQ</span>
        </div>

        <div className="register-left-content">

          <div className="register-eyebrow">
            <span className="register-eyebrow-dot"></span>
            INTELLIGENT RESUME ANALYSIS
          </div>

          <h1>
            Build your career
            <br />
            with <span>confidence.</span>
          </h1>

          <p className="register-lead">
            Make smarter career decisions with AI-powered resume
            analysis, skill insights, and recruiter tools.
          </p>

          <div className="register-highlights">

            <div className="register-highlight">
              <div className="register-highlight-icon">✦</div>
              <div>
                <strong>AI-powered analysis</strong>
                <span>Understand your resume against job requirements.</span>
              </div>
            </div>

            <div className="register-highlight">
              <div className="register-highlight-icon">◎</div>
              <div>
                <strong>Skill insights</strong>
                <span>Identify your strengths and missing skills.</span>
              </div>
            </div>

            <div className="register-highlight">
              <div className="register-highlight-icon">⌘</div>
              <div>
                <strong>Recruiter workspace</strong>
                <span>Screen multiple resumes efficiently.</span>
              </div>
            </div>

          </div>

          <div className="register-preview">
            <div className="register-preview-top">
              <span className="register-preview-label">
                RESUMEIQ ANALYSIS
              </span>
              <span className="register-preview-icon">✦</span>
            </div>

            <div className="register-preview-content">
              <div className="register-preview-line wide"></div>
              <div className="register-preview-line medium"></div>
              <div className="register-preview-line short"></div>
            </div>

            <div className="register-preview-status">
              <span className="register-preview-status-dot"></span>
              AI analysis ready
            </div>
          </div>

        </div>

        <div className="register-footer">
          © 2026 ResumeIQ. Built for smarter hiring.
        </div>

      </section>

      {/* RIGHT PANEL */}
      <section className="register-right">

        <div className="register-card">

          <div className="register-mobile-brand">
            <div className="register-brand-mark">R</div>
            <span className="register-brand-name">ResumeIQ</span>
          </div>

          <div className="register-card-top">
            <div className="register-card-icon">✦</div>

            <div className="register-card-eyebrow">
              GET STARTED
            </div>

            <h2>Create your account</h2>

            <p className="register-card-subtitle">
              Join ResumeIQ and take the next step in your career.
            </p>
          </div>

          {error && (
            <div className="register-alert">
              <span>!</span>
              {error}
            </div>
          )}

          <form className="register-form" onSubmit={handleRegister}>

            <div className="register-field">
              <label htmlFor="fullName">Full name</label>
              <input
                id="fullName"
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="role">Account type</label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="STUDENT">Student</option>
                <option value="RECRUITER">Recruiter</option>
              </select>
              <span className="register-field-hint">
                Choose the account type that matches your use.
              </span>
            </div>

            <div className="register-field">
              <label htmlFor="password">Password</label>

              <div className="register-input-group">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="register-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>

              {password.length > 0 && (
                <div className="password-requirements">
                  <div className="password-requirements-heading">
                    PASSWORD REQUIREMENTS
                  </div>

                  <div className="password-requirements-grid">
                    {passwordRules.map((rule, index) => (
                      <div
                        key={index}
                        className={`password-requirement ${
                          rule.valid ? 'valid' : ''
                        }`}
                      >
                        <span className="requirement-icon">
                          {rule.valid ? '✓' : '○'}
                        </span>
                        <span>{rule.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="register-field">
              <label htmlFor="confirmPassword">Confirm password</label>

              <input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />

              {confirmPassword.length > 0 && (
                <div
                  className={`password-match ${
                    passwordsMatch ? 'valid' : 'invalid'
                  }`}
                >
                  {passwordsMatch
                    ? '✓ Passwords match'
                    : '✕ Passwords do not match'}
                </div>
              )}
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
                  Create account
                  <span>→</span>
                </>
              )}
            </button>

          </form>

          <div className="register-divider">
            <span>OR</span>
          </div>

          <div className="register-auth-switch">
            Already have an account?
            <button
              type="button"
              className="register-link-btn"
              onClick={onSwitchToLogin}
            >
              Sign in
            </button>
          </div>

          <div className="register-security-note">
            <span>▣</span>
            Your account is protected with secure authentication.
          </div>

        </div>

      </section>

    </div>
  )
}

export default Register
