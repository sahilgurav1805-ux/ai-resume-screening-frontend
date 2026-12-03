
import { useEffect, useState } from 'react'
import api from './api/axiosConfig'
import './RecruiterDashboard.css'
import LogoutButton from './LogoutButton'

// Safely format screening dates
const formatDate = (dateValue) => {
  if (!dateValue) return 'Date unavailable'

  const date = new Date(dateValue)

  if (Number.isNaN(date.getTime())) {
    return dateValue
  }

  return date.toLocaleString()
}

// Keep match scores within a valid range
const getMatchPercentage = (resume) => {
  const score = Number(resume?.matchPercentage)

  if (!Number.isFinite(score)) return 0

  return Math.min(100, Math.max(0, score))
}

// Reusable candidate card
function CandidateCard({ candidate }) {
  const resume = candidate.resumeResponse
  const accepted = candidate.status === 'ACCEPTED'
  const matchPercentage = getMatchPercentage(resume)

  return (
    <div className="recruiter-candidate-card">

      <div className="recruiter-candidate-header">

        <div className="candidate-info">

          <div className="candidate-avatar">
            {candidate.fileName?.charAt(0)?.toUpperCase() || 'C'}
          </div>

          <div>
            <h3>{candidate.fileName || 'Unnamed resume'}</h3>

            <span
              className={
                accepted
                  ? 'candidate-status accepted'
                  : 'candidate-status rejected'
              }
            >
              {candidate.status || 'UNKNOWN'}
            </span>
          </div>

        </div>

        {resume && (
          <div className="candidate-match">
            <strong>{matchPercentage.toFixed(1)}%</strong>
            <small>Match Score</small>
          </div>
        )}

      </div>

      {resume ? (
        <>
          <div className="candidate-rank">
            Candidate Rank: #{candidate.rank ?? 'N/A'}
          </div>

          <div
            className="candidate-progress"
            role="progressbar"
            aria-label="Candidate match percentage"
            aria-valuenow={matchPercentage}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              style={{
                width: `${matchPercentage}%`
              }}
            />
          </div>

          <div className="candidate-skills">

            <div>
              <h4>✓ Matched Skills</h4>

              {(resume.matchedSkills || []).length > 0 ? (
                resume.matchedSkills.map((skill, index) => (
                  <span
                    className="skill-matched"
                    key={`${skill}-${index}`}
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <small>No matched skills.</small>
              )}
            </div>

            <div>
              <h4>✕ Missing Skills</h4>

              {(resume.missingSkills || []).length > 0 ? (
                resume.missingSkills.map((skill, index) => (
                  <span
                    className="skill-missing"
                    key={`${skill}-${index}`}
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <small>No missing skills.</small>
              )}
            </div>

          </div>
        </>
      ) : (
        <p className="candidate-message">
          {candidate.message || 'No analysis details available.'}
        </p>
      )}

    </div>
  )
}

function RecruiterDashboard() {
  const [jobDescription, setJobDescription] = useState('')
  const [requiredSkills, setRequiredSkills] = useState('')
  const [files, setFiles] = useState([])
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)

  const [screeningHistory, setScreeningHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState('')

  // Dashboard statistics
  const acceptedCandidates = results.filter(
    (candidate) => candidate.status === 'ACCEPTED'
  )

  const shortlistedCandidates = acceptedCandidates.filter(
    (candidate) =>
      getMatchPercentage(candidate.resumeResponse) >= 70
  )

  // Fetch persistent screening history
  const fetchScreeningHistory = async () => {
    try {
      setHistoryLoading(true)
      setHistoryError('')

      const response = await api.get('/api/recruiter/history')

      const history = Array.isArray(response.data)
        ? response.data
        : []

      setScreeningHistory(history)

      // Restore latest screening results
      const latestCandidates = history[0]?.candidates

      setResults(
        Array.isArray(latestCandidates)
          ? latestCandidates
          : []
      )

    } catch (err) {
      console.error('History loading error:', err)

      setHistoryError(
        err.response?.data?.message ||
        'Unable to load screening history. Please try again.'
      )

    } finally {
      setHistoryLoading(false)
    }
  }

  // Load screening history on component mount
  useEffect(() => {
    let cancelled = false

    const loadHistory = async () => {
      try {
        setHistoryLoading(true)
        setHistoryError('')

        const response = await api.get('/api/recruiter/history')

        if (cancelled) return

        const history = Array.isArray(response.data)
          ? response.data
          : []

        setScreeningHistory(history)

        const latestCandidates = history[0]?.candidates

        setResults(
          Array.isArray(latestCandidates)
            ? latestCandidates
            : []
        )

      } catch (err) {
        if (cancelled) return

        console.error('History loading error:', err)

        setHistoryError(
          err.response?.data?.message ||
          'Unable to load screening history. Please try again.'
        )

      } finally {
        if (!cancelled) {
          setHistoryLoading(false)
        }
      }
    }

    loadHistory()

    return () => {
      cancelled = true
    }
  }, [])

  // Open screening form
  const openScreeningForm = () => {
    setShowForm(true)
    setError('')
  }

  // Cancel and reset screening form
  const cancelScreening = () => {
    if (loading) return

    setShowForm(false)
    setFiles([])
    setJobDescription('')
    setRequiredSkills('')
    setError('')
  }

  // Validate selected PDF files
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || [])

    const validFiles = selectedFiles.filter((file) => {
      const isPdf =
        file.type === 'application/pdf' ||
        file.name.toLowerCase().endsWith('.pdf')

      return isPdf && file.size > 0
    })

    setFiles(validFiles)

    if (validFiles.length !== selectedFiles.length) {
      setError('Please select valid, non-empty PDF files only.')
    } else {
      setError('')
    }
  }

  // Handle bulk resume screening
  const handleScreening = async (e) => {
    e.preventDefault()

    if (!jobDescription.trim() || !requiredSkills.trim()) {
      setError(
        'Please enter the job description and required skills.'
      )
      return
    }

    if (files.length === 0) {
      setError('Please select at least one PDF resume.')
      return
    }

    // Split skills using newline, comma, or semicolon
    const parsedSkills = requiredSkills
      .split(/[\r\n,;]+/)
      .map((skill) => skill.trim())
      .filter(Boolean)

    if (parsedSkills.length === 0) {
      setError('Please enter at least one valid skill.')
      return
    }

    const formData = new FormData()

    formData.append('jobDescription', jobDescription.trim())

    // Send each skill on a separate line
    formData.append(
      'requiredSkills',
      parsedSkills.join('\n')
    )

    files.forEach((file) => {
      formData.append('files', file)
    })

    try {
      setLoading(true)
      setError('')

      const response = await api.post(
        '/api/recruiter/screen-resumes',
        formData
      )

      const screeningResults = Array.isArray(response.data)
        ? response.data
        : []

      setResults(screeningResults)

      // Reset form after successful screening
      setShowForm(false)
      setFiles([])
      setJobDescription('')
      setRequiredSkills('')

      // Refresh saved screening history
      try {
        const historyResponse = await api.get(
          '/api/recruiter/history'
        )

        const history = Array.isArray(historyResponse.data)
          ? historyResponse.data
          : []

        setScreeningHistory(history)
        setHistoryError('')

      } catch (historyErr) {
        console.error('History refresh error:', historyErr)

        setHistoryError(
          'Screening completed, but history could not be refreshed. Refresh the page to try again.'
        )
      }

    } catch (err) {
      console.error('Screening error:', err)

      const message = err.response?.data

      setError(
        typeof message === 'string'
          ? message
          : message?.message ||
            'Unable to screen resumes. Please try again.'
      )

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="recruiter-dashboard">

      {/* Sidebar */}
      <aside className="recruiter-sidebar">

        <div className="recruiter-brand">
          <div className="brand-icon">✦</div>
          <h2>ResumeIQ</h2>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav>
          <a href="#overview" className="active">
            <span>▦</span> Overview
          </a>

          <a href="#screening">
            <span>＋</span> Screen Resumes
          </a>

          <a href="#results">
            <span>♙</span> Candidates
          </a>

          <a href="#history">
            <span>◷</span> Screening History
          </a>
        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-user">
            <div className="user-avatar">R</div>

            <div>
              <strong>Recruiter</strong>
              <small>Recruiter Account</small>
            </div>
          </div>

          <LogoutButton />

        </div>

      </aside>

      {/* Main Content */}
      <main className="recruiter-main">

        {/* Header */}
        <header className="recruiter-header">

          <div>
            <p className="header-eyebrow">
              WORKSPACE / OVERVIEW
            </p>

            <h1>Recruiter Dashboard</h1>

            <p>
              Manage your recruitment and discover great talent.
            </p>
          </div>

          <span className="recruiter-badge">
            RECRUITER
          </span>

        </header>

        {/* Welcome Section */}
        <section
          className="recruiter-welcome"
          id="overview"
        >

          <div>
            <span className="welcome-label">
              AI-POWERED RECRUITMENT
            </span>

            <h2>Find the right talent, faster.</h2>

            <p>
              Screen multiple resumes, analyze candidate skills
              and identify the best matches for your job requirements.
            </p>

            <button
              type="button"
              className="welcome-btn"
              onClick={openScreeningForm}
            >
              + Start New Screening
            </button>
          </div>

          <div className="welcome-illustration">
            <div className="illustration-icon">✦</div>
            <span>Smart Resume Screening</span>
            <small>Powered by AI</small>
          </div>

        </section>

        {/* Statistics */}
        <section className="recruiter-stats">

          <div className="recruiter-stat-card">
            <div className="stat-icon blue">▤</div>

            <div>
              <p>Resumes Screened</p>
              <h3>{results.length}</h3>
              <small>Latest screening batch</small>
            </div>
          </div>

          <div className="recruiter-stat-card">
            <div className="stat-icon purple">▦</div>

            <div>
              <p>Screening Sessions</p>
              <h3>{screeningHistory.length}</h3>
              <small>Total saved sessions</small>
            </div>
          </div>

          <div className="recruiter-stat-card">
            <div className="stat-icon green">✓</div>

            <div>
              <p>Shortlisted Candidates</p>
              <h3>{shortlistedCandidates.length}</h3>
              <small>Match score 70% or above</small>
            </div>
          </div>

        </section>

        {/* Resume Screening */}
        <section
          className="recruiter-action-card"
          id="screening"
        >

          <div className="section-heading">

            <div>
              <h2>Resume Screening</h2>

              <p>
                Upload resumes and evaluate candidates
                against a job description.
              </p>
            </div>

            {!showForm && (
              <button
                type="button"
                className="recruiter-primary-btn"
                onClick={openScreeningForm}
              >
                + New Screening
              </button>
            )}

          </div>

          {showForm ? (

            <form
              className="recruiter-screening-form"
              onSubmit={handleScreening}
            >

              <div className="recruiter-form-group">
                <label htmlFor="jobDescription">
                  Job Description
                </label>

                <textarea
                  id="jobDescription"
                  placeholder="Describe the role, responsibilities and qualifications..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  required
                  rows={5}
                />
              </div>

              <div className="recruiter-form-group">
                <label htmlFor="requiredSkills">
                  Required Skills
                </label>

                <textarea
                  id="requiredSkills"
                  placeholder={'Enter one skill per line:\nJava\nSpring Boot\nSpring MVC\nMySQL'}
                  value={requiredSkills}
                  onChange={(e) => setRequiredSkills(e.target.value)}
                  required
                  rows={6}
                />

                <small>
                  Enter one skill per line, or separate skills using commas or semicolons.
                </small>
              </div>

              <div className="recruiter-form-group">
                <label htmlFor="resumeFiles">
                  Candidate Resumes
                </label>

                <input
                  id="resumeFiles"
                  type="file"
                  accept=".pdf,application/pdf"
                  multiple
                  onChange={handleFileChange}
                />

                <small>
                  Select multiple PDF files.
                </small>

                {files.length > 0 && (
                  <div className="recruiter-selected-files">

                    <strong>
                      {files.length} resumes selected
                    </strong>

                    {files.map((file, index) => (
                      <p key={`${file.name}-${index}`}>
                        📄 {file.name}
                      </p>
                    ))}

                  </div>
                )}
              </div>

              {error && (
                <p className="recruiter-error" role="alert">
                  {error}
                </p>
              )}

              <div className="form-actions">

                <button
                  type="button"
                  className="recruiter-cancel-btn"
                  onClick={cancelScreening}
                  disabled={loading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="recruiter-primary-btn"
                  disabled={loading}
                >
                  {loading
                    ? 'Screening Resumes...'
                    : 'Start Screening'}
                </button>

              </div>

            </form>

          ) : (

            <div className="screening-empty">
              <div className="empty-icon">📄</div>

              <h3>
                Ready to find your next candidate?
              </h3>

              <p>
                Start a screening session by adding a job
                description and uploading candidate resumes.
              </p>
            </div>

          )}

        </section>

        {/* Latest Screening Results */}
        {results.length > 0 && (
          <section
            className="recruiter-results"
            id="results"
          >

            <div className="section-heading">

              <div>
                <h2>Screening Results</h2>

                <p>
                  Candidate analysis from your latest screening.
                </p>
              </div>

              <span className="results-count">
                {results.length} Candidates
              </span>

            </div>

            {results.map((candidate, index) => (
              <CandidateCard
                key={`${candidate.fileName || 'candidate'}-${index}`}
                candidate={candidate}
              />
            ))}

          </section>
        )}

        {/* Persistent Screening History */}
        <section
          className="recruiter-results"
          id="history"
        >

          <div className="section-heading">

            <div>
              <h2>Screening History</h2>

              <p>
                View your previously screened candidates
                and screening sessions.
              </p>
            </div>

            <span className="results-count">
              {Math.max(0, screeningHistory.length - 1)}
              {' '}Previous Sessions
            </span>

          </div>

          {historyLoading ? (

            <div className="screening-empty">
              <p>Loading screening history...</p>
            </div>

          ) : historyError ? (

            <div>
              <p className="recruiter-error">
                {historyError}
              </p>

              <button
                type="button"
                className="recruiter-primary-btn"
                onClick={fetchScreeningHistory}
              >
                Retry Loading History
              </button>
            </div>

          ) : screeningHistory.length <= 1 ? (

            <div className="screening-empty">
              <div className="empty-icon">📁</div>

              <h3>No previous screening sessions</h3>

              <p>
                Your previous screening sessions will
                appear here.
              </p>
            </div>

          ) : (

            screeningHistory.slice(1).map((session) => (

              <div
                className="recruiter-action-card"
                key={session.id}
              >

                <div className="section-heading">

                  <div>
                    <h3>Screening #{session.id}</h3>

                    <p>
                      {session.jobDescription}
                    </p>

                    <small>
                      Required Skills: {session.requiredSkills}
                    </small>

                    <br />

                    <small>
                      Date: {formatDate(session.createdAt)}
                    </small>
                  </div>

                  <span className="results-count">
                    {session.candidates?.length ?? 0}
                    {' '}Candidates
                  </span>

                </div>

                {(session.candidates || []).map((candidate, index) => (
                  <CandidateCard
                    key={`${session.id}-${candidate.fileName || 'candidate'}-${index}`}
                    candidate={candidate}
                  />
                ))}

              </div>

            ))

          )}

        </section>

      </main>

    </div>
  )
}

export default RecruiterDashboard
