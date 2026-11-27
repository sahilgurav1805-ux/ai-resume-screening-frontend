import './RecruiterDashboard.css'
import LogoutButton from './LogoutButton'
function RecruiterDashboard() {
  return (
    <div className="recruiter-dashboard">
      <aside className="recruiter-sidebar">
        <h2>✦ ResumeAI</h2>

        <nav>
          <a href="#overview" className="active">Overview</a>
          <a href="#candidates">Candidates</a>
          <a href="#jobs">Job Descriptions</a>
          <a href="#settings">Settings</a>
        </nav>

       <LogoutButton />
      </aside>

      <main className="recruiter-main">
        <header className="recruiter-header">
          <div>
            <h1>Recruiter Dashboard</h1>
            <p>Manage candidates and screen resumes with AI.</p>
          </div>
          <span className="recruiter-badge">RECRUITER</span>
        </header>

        <section className="recruiter-welcome">
          <h2>Welcome to ResumeAI 👋</h2>
          <p>
            Find the right candidates faster with AI-powered resume screening.
          </p>
        </section>

        <section className="recruiter-stats">
          <div className="recruiter-stat-card">
            <h3>0</h3>
            <p>Total Resumes Screened</p>
          </div>

          <div className="recruiter-stat-card">
            <h3>0</h3>
            <p>Job Descriptions</p>
          </div>

          <div className="recruiter-stat-card">
            <h3>0</h3>
            <p>Shortlisted Candidates</p>
          </div>
        </section>

        <section className="recruiter-action-card">
          <h2>Start Screening Candidates</h2>
          <p>
            Upload candidate resumes and compare them against your job
            requirements.
          </p>

          <button disabled>
            Resume Screening — Coming Soon
          </button>
        </section>
      </main>
    </div>
  )
}

export default RecruiterDashboard