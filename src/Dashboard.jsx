
import { useState } from 'react'
import api from './api/axiosConfig'
import LogoutButton from './LogoutButton'
import './App.css'

function Dashboard() {
  const [analysisResult, setAnalysisResult] = useState(null)
  const [resume, setResume] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [requiredSkills, setRequiredSkills] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')



  const userName = localStorage.getItem('userName') || 'Student'

  // Handle PDF upload
  const handleFileChange = (event) => {
    const file = event.target.files[0]

    if (!file) return

    setError('')
    setAnalysisResult(null)

    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file.')
      setResume(null)
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5 MB.')
      setResume(null)
      event.target.value = ''
      return
    }

    setResume(file)
  }

  // Analyze resume
  const handleAnalyze = async () => {
    setError('')

    if (!resume) {
      setError('Please upload your resume first.')
      return
    }

    if (!jobDescription.trim()) {
      setError('Please enter the job description.')
      return
    }

    if (!requiredSkills.trim()) {
      setError('Please enter the required skills.')
      return
    }

    const formData = new FormData()
    formData.append('file', resume)
    formData.append('jobDescription', jobDescription)
    formData.append('requiredSkills', requiredSkills)

    try {
      setLoading(true)
      setAnalysisResult(null)

      const response = await api.post(
        '/api/ai/analyze-complete',
        formData
      )

      setAnalysisResult(response.data)

    } catch (err) {
      console.error('Analysis error:', err)

      const errorData = err.response?.data

      const errorMessage =
        typeof errorData === 'string'
          ? errorData
          : errorData?.message ||
            'Something went wrong while analyzing your resume.'

      setError(errorMessage)

    } finally {
      setLoading(false)
    }
  }

  // Analysis data
  const matchPercentage =
    analysisResult?.skillAnalysis?.matchPercentage ?? 0

  const matchedSkills =
    analysisResult?.skillAnalysis?.matchedSkills || []

  const missingSkills =
    analysisResult?.skillAnalysis?.missingSkills || []

  const formattingWarnings =
    analysisResult?.formattingReport?.formattingWarnings || []

  const strengths =
    analysisResult?.aiAnalysis?.strengths || []

  const suggestions =
    analysisResult?.aiAnalysis?.improvementSuggestions || []

  const projects =
    analysisResult?.aiAnalysis?.projects || []

  const education =
    analysisResult?.aiAnalysis?.education || {}

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">R</div>
          <span>ResumeIQ</span>
        </div>

        <div className="sidebar-menu">
          <p className="menu-heading">MENU</p>

          <div className="menu-item active">
            <span>▦</span>
            Dashboard
          </div>

          <div className="menu-item">
            <span>▤</span>
            Resume Analysis
          </div>

          <div className="menu-item">
            <span>◷</span>
            History
          </div>
        </div>

        <div className="sidebar-bottom">

          <div className="help-card">
            <div className="help-icon">?</div>
            <strong>Need help?</strong>
            <p>
              Improve your resume and get better results.
            </p>
          </div>

          <div className="user-profile">

            <div className="topbar-avatar">
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className="user-details">
              <strong>{userName}</strong>
              <small>Student Account</small>
            </div>

            <LogoutButton />

          </div>

        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Topbar */}
        <header className="topbar">

          <div>
            <h2>Dashboard</h2>
            <p>Manage and analyze your resume</p>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={toggleTheme}
            >
              {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </button>
          </div>

        </header>

        {/* Welcome Section */}
        <section className="welcome-section">

          <div>
            <span className="welcome-label">
              STUDENT WORKSPACE
            </span>

            <h1>Welcome back, {userName}! 👋</h1>

            <p>
              Ready to improve your resume? Analyze it against a job
              description and discover where you can improve.
            </p>
          </div>

          <div className="welcome-decoration">
            <div className="decoration-circle">✦</div>
          </div>

        </section>

        {/* Statistics */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon purple">▤</div>

            <div>
              <p>Total Analyses</p>
              <h2>{analysisResult ? '1' : '0'}</h2>
              <small>Current session</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">✓</div>

            <div>
              <p>Resume Match</p>
              <h2>
                {analysisResult ? `${matchPercentage}%` : '—'}
              </h2>
              <small>Latest analysis</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">↑</div>

            <div>
              <p>Resume Uploaded</p>
              <h2>{resume ? '1' : '0'}</h2>
              <small>Current session</small>
            </div>
          </div>

        </section>

        {/* Resume Analyzer */}
        <section className="section-container">

          <div className="section-heading">
            <div>
              <h2>Resume Analyzer</h2>
              <p>
                Upload your resume and compare it with a job description.
              </p>
            </div>

            <span className="ai-badge">✦ AI Powered</span>
          </div>

          <div className="analyzer-grid">

            {/* Upload Box */}
            <div className="upload-box">

              <div className="upload-icon">↑</div>

              <h3>Upload your resume</h3>

              <p>
                Select your resume in PDF format.
                Maximum file size: 5 MB.
              </p>

              <label
                htmlFor="resume-upload"
                className="upload-button"
              >
                Choose PDF
              </label>

              <input
                id="resume-upload"
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                hidden
              />

              {resume && (
                <div className="selected-file">
                  <span>📄</span>

                  <div>
                    <strong>{resume.name}</strong>
                    <small>
                      {(resume.size / (1024 * 1024)).toFixed(2)} MB
                    </small>
                  </div>
                </div>
              )}

            </div>

            {/* Job Description */}
            <div className="jd-box">

              <div className="form-group">
                <label htmlFor="job-description">
                  Job Description
                </label>

                <textarea
                  id="job-description"
                  placeholder="Paste the job description here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows="6"
                />
              </div>

              <div className="form-group">
                <label htmlFor="required-skills">
                  Required Skills
                </label>

                <textarea
                  id="required-skills"
                  placeholder="Example: Java, Spring Boot, MySQL, DSA..."
                  value={requiredSkills}
                  onChange={(e) => setRequiredSkills(e.target.value)}
                  rows="4"
                />
              </div>

            </div>

          </div>

          {error && (
            <div className="error-message">
              {String(error)}
            </div>
          )}

          <div className="analyze-action">
            <button
              className="analyze-btn"
              onClick={handleAnalyze}
              disabled={loading}
            >
              {loading
                ? 'Analyzing your resume...'
                : 'Analyze Resume →'}
            </button>
          </div>

        </section>

        {/* Analysis Results */}
        {analysisResult && (
          <section className="results-section">

            <div className="section-heading">
              <div>
                <h2>Analysis Results</h2>
                <p>
                  Here is the analysis of your uploaded resume.
                </p>
              </div>

              <span className="success-badge">
                ✓ Analysis Complete
              </span>
            </div>

            {/* Match Score */}
            <div className="result-card match-card">

              <div className="result-card-heading">
                <div>
                  <h3>Resume Match Score</h3>
                  <p>
                    How well your resume matches the job requirements.
                  </p>
                </div>
              </div>

              <div className="match-score">

                <div className="score-number">
                  {matchPercentage}%
                </div>

                <div className="score-info">
                  <strong>Skill Match</strong>

                  <p>
                    {matchPercentage >= 75
                      ? 'Great match! Your resume covers many required skills.'
                      : matchPercentage >= 40
                        ? 'Good start. There are some skills you can improve.'
                        : 'Your resume needs improvement for this job.'}
                  </p>
                </div>

              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, Number(matchPercentage) || 0)
                    )}%`
                  }}
                />
              </div>

            </div>

            {/* Skills */}
            <div className="results-grid">

              <div className="result-card">
                <h3>✓ Matched Skills</h3>

                <p className="result-description">
                  Skills found in your resume.
                </p>

                <div className="skill-list">
                  {matchedSkills.length > 0 ? (
                    matchedSkills.map((skill, index) => (
                      <span
                        className="skill-tag matched"
                        key={index}
                      >
                        ✓ {skill}
                      </span>
                    ))
                  ) : (
                    <p className="no-data">
                      No matched skills found.
                    </p>
                  )}
                </div>
              </div>

              <div className="result-card">
                <h3>! Missing Skills</h3>

                <p className="result-description">
                  Skills that may need attention.
                </p>

                <div className="skill-list">
                  {missingSkills.length > 0 ? (
                    missingSkills.map((skill, index) => (
                      <span
                        className="skill-tag missing"
                        key={index}
                      >
                        + {skill}
                      </span>
                    ))
                  ) : (
                    <p className="no-data">
                      No missing skills found.
                    </p>
                  )}
                </div>
              </div>

            </div>

            {/* Formatting Report */}
            <div className="result-card">

              <h3>Resume Formatting Report</h3>

              <div className="formatting-info">
                <div>
                  <span>Page Count</span>
                  <strong>
                    {analysisResult.formattingReport?.pageCount ?? '—'}
                  </strong>
                </div>
              </div>

              <h4>Formatting Warnings</h4>

              {formattingWarnings.length > 0 ? (
                <ul className="warning-list">
                  {formattingWarnings.map((warning, index) => (
                    <li key={index}>{warning}</li>
                  ))}
                </ul>
              ) : (
                <p className="no-data">
                  No formatting warnings reported.
                </p>
              )}

            </div>

            {/* AI Feedback */}
            <div className="results-grid">

              <div className="result-card">
                <h3>✦ Resume Strengths</h3>

                <p className="result-description">
                  Positive points identified by AI.
                </p>

                {strengths.length > 0 ? (
                  <ul className="feedback-list">
                    {strengths.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="no-data">
                    No strengths reported.
                  </p>
                )}
              </div>

              <div className="result-card">
                <h3>Improvement Suggestions</h3>

                <p className="result-description">
                  Recommendations to improve your resume.
                </p>

                {suggestions.length > 0 ? (
                  <ul className="feedback-list">
                    {suggestions.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="no-data">
                    No suggestions reported.
                  </p>
                )}
              </div>

            </div>

            {/* Education */}
            <div className="result-card">

              <h3>Education Details</h3>

              <div className="education-grid">

                <div>
                  <span>Qualification</span>
                  <strong>
                    {education.qualification || 'Not available'}
                  </strong>
                </div>

                <div>
                  <span>Institution</span>
                  <strong>
                    {education.institution || 'Not available'}
                  </strong>
                </div>

                <div>
                  <span>CGPA</span>
                  <strong>
                    {education.cgpa || 'Not available'}
                  </strong>
                </div>

              </div>

            </div>

            {/* Projects */}
            <div className="result-card">

              <h3>Projects Identified</h3>

              {projects.length > 0 ? (
                <div className="project-list">
                  {projects.map((project, index) => (
                    <div className="project-item" key={index}>
                      <h4>
                        {project.name || 'Untitled Project'}
                      </h4>

                      <p>
                        {project.description ||
                          'No description available.'}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-data">
                  No projects identified.
                </p>
              )}

            </div>

          </section>
        )}

        {/* Recent Activity */}
        <section className="recent-section">

          <div className="section-heading">
            <div>
              <h2>Recent Activity</h2>
              <p>
                Your latest resume analysis in this session.
              </p>
            </div>
          </div>

          {analysisResult ? (
            <div className="activity-card">

              <div className="activity-file-icon">PDF</div>

              <div className="activity-details">
                <strong>
                  {resume?.name || 'Resume analysis'}
                </strong>

                <small>
                  Analysis completed successfully
                </small>
              </div>

              <div className="activity-score">
                {matchPercentage}%
                <small>Match</small>
              </div>

            </div>
          ) : (
            <div className="empty-activity">
              <div>▤</div>
              <h3>No recent activity</h3>
              <p>Your resume analysis will appear here.</p>
            </div>
          )}

        </section>

        {/* Footer */}
        <footer className="dashboard-footer">
          © 2026 ResumeIQ. Built to help you improve your career.
        </footer>

      </main>

    </div>
  )
}

export default Dashboard
