
import { useState, useEffect } from 'react'
import api from './api/axiosConfig'
import LogoutButton from './LogoutButton'
import './App.css'
import './StudentLogout.css'

// Safely parse the JSON saved in the database.
const parseAnalysisResult = (result) => {
  if (!result) return {}

  if (typeof result === 'object') return result

  try {
    return JSON.parse(result)
  } catch (error) {
    console.error('Could not parse saved analysis:', error)
    return {}
  }
}

const formatDate = (dateValue) => {
  if (!dateValue) return 'Date unavailable'

  const date = new Date(dateValue)

  if (Number.isNaN(date.getTime())) {
    return String(dateValue)
  }

  return date.toLocaleString()
}

// Displays complete historical analysis.
// Supports both old records and new complete-analysis records.
function HistoryAnalysisDetails({ analysis }) {
  const isNewFormat = Boolean(analysis?.aiAnalysis)

  const aiAnalysis = isNewFormat
    ? analysis.aiAnalysis
    : analysis || {}

  const skillAnalysis = isNewFormat
    ? analysis.skillAnalysis || {}
    : null

  const formattingReport = isNewFormat
    ? analysis.formattingReport || {}
    : null

  const education = aiAnalysis.education || {}

  const projects = Array.isArray(aiAnalysis.projects)
    ? aiAnalysis.projects
    : []

  const strengths = Array.isArray(aiAnalysis.strengths)
    ? aiAnalysis.strengths
    : []

  const suggestions = Array.isArray(aiAnalysis.improvementSuggestions)
    ? aiAnalysis.improvementSuggestions
    : []

  const skills = Array.isArray(aiAnalysis.skills)
    ? aiAnalysis.skills
    : []

  const internships = Array.isArray(aiAnalysis.internships)
    ? aiAnalysis.internships
    : []

  const requirements = Array.isArray(aiAnalysis.jobRequirements)
    ? aiAnalysis.jobRequirements
    : []

  const matchedSkills = Array.isArray(skillAnalysis?.matchedSkills)
    ? skillAnalysis.matchedSkills
    : []

  const missingSkills = Array.isArray(skillAnalysis?.missingSkills)
    ? skillAnalysis.missingSkills
    : []

  const formattingWarnings = Array.isArray(
    formattingReport?.formattingWarnings
  )
    ? formattingReport.formattingWarnings
    : []

  const percentage = Number(skillAnalysis?.matchPercentage) || 0

  return (
    <div className="history-analysis-details">

      {/* Resume Match Score */}
      {skillAnalysis && (
        <>
          <div className="result-card match-card">
            <h3>Resume Match Score</h3>

            <div className="match-score">
              <div className="score-number">
                {percentage.toFixed(2)}%
              </div>

              <div className="score-info">
                <strong>Skill Match</strong>
                <p>
                  {percentage >= 75
                    ? 'Great match! Your resume covers many required skills.'
                    : percentage >= 40
                      ? 'Good start. There are some skills you can improve.'
                      : 'Your resume needs improvement for this job.'}
                </p>
              </div>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(100, Math.max(0, percentage))}%`
                }}
              />
            </div>
          </div>

          <div className="results-grid">
            <div className="result-card">
              <h3>✓ Matched Skills</h3>

              <div className="skill-list">
                {matchedSkills.length > 0 ? (
                  matchedSkills.map((skill, index) => (
                    <span className="skill-tag matched" key={index}>
                      ✓ {skill}
                    </span>
                  ))
                ) : (
                  <p className="no-data">No matched skills found.</p>
                )}
              </div>
            </div>

            <div className="result-card">
              <h3>! Missing Skills</h3>

              <div className="skill-list">
                {missingSkills.length > 0 ? (
                  missingSkills.map((skill, index) => (
                    <span className="skill-tag missing" key={index}>
                      + {skill}
                    </span>
                  ))
                ) : (
                  <p className="no-data">No missing skills found.</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Formatting Report */}
      {formattingReport && (
        <div className="result-card">
          <h3>Resume Formatting Report</h3>

          <div className="formatting-info">
            <div>
              <span>Page Count</span>
              <strong>{formattingReport.pageCount ?? '—'}</strong>
            </div>

            <div>
              <span>Font Sizes</span>
              <strong>
                {formattingReport.fontSizes?.length > 0
                  ? formattingReport.fontSizes.join(', ')
                  : 'Not available'}
              </strong>
            </div>

            <div>
              <span>Font Names</span>
              <strong>
                {formattingReport.fontNames?.length > 0
                  ? formattingReport.fontNames.join(', ')
                  : 'Not available'}
              </strong>
            </div>
          </div>

          {formattingReport.pageMessage && (
            <p>{formattingReport.pageMessage}</p>
          )}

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
      )}

      {/* Education */}
      <div className="result-card">
        <h3>Education Details</h3>

        <div className="education-grid">
          <div>
            <span>Qualification</span>
            <strong>{education.qualification || 'Not available'}</strong>
          </div>

          <div>
            <span>Institution</span>
            <strong>{education.institution || 'Not available'}</strong>
          </div>

          <div>
            <span>CGPA</span>
            <strong>{education.cgpa || 'Not available'}</strong>
          </div>

          <div>
            <span>Graduation Year</span>
            <strong>{education.graduationYear || 'Not available'}</strong>
          </div>
        </div>
      </div>

      {/* Strengths and Suggestions */}
      <div className="results-grid">
        <div className="result-card">
          <h3>✦ Resume Strengths</h3>

          {strengths.length > 0 ? (
            <ul className="feedback-list">
              {strengths.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="no-data">No strengths reported.</p>
          )}
        </div>

        <div className="result-card">
          <h3>Improvement Suggestions</h3>

          {suggestions.length > 0 ? (
            <ul className="feedback-list">
              {suggestions.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="no-data">No suggestions reported.</p>
          )}
        </div>
      </div>

      {/* Projects */}
      <div className="result-card">
        <h3>Projects Identified</h3>

        {projects.length > 0 ? (
          <div className="project-list">
            {projects.map((project, index) => (
              <div className="project-item" key={index}>
                <h4>{project.name || 'Untitled Project'}</h4>

                <p>
                  {project.description || 'No description available.'}
                </p>

                {project.technologies?.length > 0 && (
                  <p>
                    <strong>Technologies: </strong>
                    {project.technologies.join(', ')}
                  </p>
                )}

                {project.evidence && (
                  <p>
                    <strong>Evidence: </strong>
                    {project.evidence}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="no-data">No projects identified.</p>
        )}
      </div>

      {/* AI Identified Skills and Internships */}
      <div className="results-grid">
        <div className="result-card">
          <h3>Skills Identified by AI</h3>

          {skills.length > 0 ? (
            <div className="skill-list">
              {skills.map((skill, index) => (
                <span className="skill-tag matched" key={index}>
                  {typeof skill === 'string' ? skill : skill.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="no-data">No skills identified.</p>
          )}
        </div>

        <div className="result-card">
          <h3>Internships and Experience</h3>

          {internships.length > 0 ? (
            <div className="project-list">
              {internships.map((item, index) => (
                <div className="project-item" key={index}>
                  <h4>{item.role || 'Experience'}</h4>
                  <p>{item.organization || 'Organization unavailable'}</p>
                  <p>{item.description || ''}</p>
                  <small>{item.duration || ''}</small>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">No internships identified.</p>
          )}
        </div>
      </div>

      {/* Job Requirements */}
      <div className="result-card">
        <h3>Job Requirements Analysis</h3>

        {requirements.length > 0 ? (
          <div className="project-list">
            {requirements.map((item, index) => (
              <div className="project-item" key={index}>
                <h4>{item.requirement}</h4>

                <p>
                  <strong>Status: </strong>
                  {item.status || 'Not specified'}
                </p>

                {item.evidence && (
                  <p>
                    <strong>Evidence: </strong>
                    {item.evidence}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="no-data">No job requirements reported.</p>
        )}
      </div>
    </div>
  )
}

function Dashboard() {
  const [analysisResult, setAnalysisResult] = useState(null)
  const [resume, setResume] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [requiredSkills, setRequiredSkills] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Database history states
  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState('')
  const [selectedHistory, setSelectedHistory] = useState(null)

  const [activeSection, setActiveSection] = useState('dashboard-home')

  const userName = localStorage.getItem('userName') || 'Student'

  // Fetch previous analyses from the backend.
  const loadHistory = async () => {
    try {
      setHistoryLoading(true)
      setHistoryError('')

      const response = await api.get('/api/ai/history')

      setHistory(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      console.error('History loading error:', err)

      setHistoryError(
        err.response?.data?.message ||
        'Unable to load your analysis history.'
      )
    } finally {
      setHistoryLoading(false)
    }
  }

  useEffect(() => {
    loadHistory()
  }, [])

  // Sidebar navigation
  const navigateTo = (sectionId) => {
    setActiveSection(sectionId)

    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }

  // Select an old analysis from history.
  const handleHistorySelect = (item) => {
    setSelectedHistory(item)
    navigateTo('student-history')
  }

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

      await loadHistory()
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

  // Current analysis data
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

  const selectedAnalysis = selectedHistory
    ? parseAnalysisResult(selectedHistory.analysis_result)
    : null

  return (
    <div className="dashboard dark">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">R</div>
          <span>ResumeIQ</span>
        </div>

        <div className="sidebar-menu">
          <p className="menu-heading">MENU</p>

          <button
            type="button"
            className={`menu-item ${
              activeSection === 'dashboard-home' ? 'active' : ''
            }`}
            style={{
              width: '100%',
              border: 'none',
              textAlign: 'left',
              font: 'inherit',
              cursor: 'pointer'
            }}
            onClick={() => navigateTo('dashboard-home')}
          >
            <span>▦</span>
            Dashboard
          </button>

          <button
            type="button"
            className={`menu-item ${
              activeSection === 'resume-analyzer' ? 'active' : ''
            }`}
            style={{
              width: '100%',
              border: 'none',
              textAlign: 'left',
              font: 'inherit',
              cursor: 'pointer'
            }}
            onClick={() => navigateTo('resume-analyzer')}
          >
            <span>▤</span>
            Resume Analysis
          </button>

          <button
            type="button"
            className={`menu-item ${
              activeSection === 'student-history' ? 'active' : ''
            }`}
            style={{
              width: '100%',
              border: 'none',
              textAlign: 'left',
              font: 'inherit',
              cursor: 'pointer'
            }}
            onClick={() => navigateTo('student-history')}
          >
            <span>◷</span>
            History
          </button>
        </div>

        {/* Sidebar Bottom */}
        <div className="sidebar-bottom">

          <div className="help-card">
            <div className="help-icon">?</div>
            <strong>Need help?</strong>
            <p>
              Improve your resume and get better results.
            </p>
          </div>

          {/* User Profile */}
          <div className="user-profile">
            <div className="topbar-avatar">
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className="user-details">
              <strong>{userName}</strong>
              <small>Student Account</small>
            </div>
          </div>

          {/* Logout Button */}
          <LogoutButton />

        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content" id="dashboard-home">

        {/* Topbar */}
        <header className="topbar">
          <div>
            <h2>Dashboard</h2>
            <p>Manage and analyze your resume</p>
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
              <h2>{history.length}</h2>
              <small>Saved in database</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">✓</div>

            <div>
              <p>Resume Match</p>
              <h2>
                {analysisResult ? `${matchPercentage}%` : '—'}
              </h2>
              <small>Latest current-session analysis</small>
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
        <section
          className="section-container"
          id="resume-analyzer"
        >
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

        {/* Current Analysis Results */}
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

            {/* Matched and Missing Skills */}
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
                        {project.description || 'No description available.'}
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

        {/* Database History */}
        <section
          className="recent-section"
          id="student-history"
        >
          <div className="section-heading">
            <div>
              <h2>Analysis History</h2>
              <p>
                All your previous resume analyses saved in the database.
              </p>
            </div>

            <button
              type="button"
              className="upload-button"
              onClick={loadHistory}
              disabled={historyLoading}
            >
              {historyLoading ? 'Refreshing...' : '↻ Refresh'}
            </button>
          </div>

          {historyError && (
            <div className="error-message">
              {historyError}
            </div>
          )}

          {historyLoading ? (
            <div className="empty-activity">
              <h3>Loading history...</h3>
              <p>Please wait while we fetch your analyses.</p>
            </div>
          ) : history.length === 0 ? (
            <div className="empty-activity">
              <div>▤</div>
              <h3>No analysis history yet</h3>
              <p>
                Your completed resume analyses will appear here.
              </p>
            </div>
          ) : (
            <div className="history-list">
              {history.map((item) => (
                <button
                  type="button"
                  className="activity-card"
                  key={item.id}
                  onClick={() => handleHistorySelect(item)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    cursor: 'pointer',
                    font: 'inherit'
                  }}
                >
                  <div className="activity-file-icon">AI</div>

                  <div className="activity-details">
                    <strong>
                      Analysis #{item.id}
                    </strong>

                    <small>
                      {formatDate(item.created_at)}
                    </small>

                    <small>
                      {item.job_description
                        ? `${item.job_description.slice(0, 100)}${
                            item.job_description.length > 100 ? '...' : ''
                          }`
                        : 'No job description available'}
                    </small>
                  </div>

                  <div className="activity-score">
                    {(() => {
                      const savedAnalysis = parseAnalysisResult(
                        item.analysis_result
                      )

                      const savedPercentage =
                        savedAnalysis?.skillAnalysis?.matchPercentage

                      return savedPercentage !== undefined &&
                        savedPercentage !== null ? (
                        <>
                          <strong>
                            {Number(savedPercentage).toFixed(1)}%
                          </strong>
                          <small>Match score</small>
                        </>
                      ) : (
                        <>
                          <span>View</span>
                          <small>Details →</small>
                        </>
                      )
                    })()}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Selected History Details */}
          {selectedHistory && (
            <div className="selected-history">
              <div className="section-heading">
                <div>
                  <h2>
                    Previous Analysis #{selectedHistory.id}
                  </h2>
                  <p>
                    Created: {formatDate(selectedHistory.created_at)}
                  </p>
                </div>

                <button
                  type="button"
                  className="upload-button"
                  onClick={() => setSelectedHistory(null)}
                >
                  Close
                </button>
              </div>

              <div className="result-card">
                <h3>Job Description</h3>
                <p>
                  {selectedHistory.job_description ||
                    'No job description available.'}
                </p>
              </div>

              <HistoryAnalysisDetails
                analysis={selectedAnalysis}
              />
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
