
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from './api/axiosConfig'
import LogoutButton from './LogoutButton'
import './AdminDashboard.css'

function AdminDashboard() {
  const navigate = useNavigate()

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalRecruiters: 0,
    totalAdmins: 0,
    totalResumeAnalyses: 0
  })

  const [recentActivity, setRecentActivity] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError('')

        const [statsResponse, activityResponse] = await Promise.all([
          api.get('/api/admin/dashboard/stats'),
          api.get('/api/admin/dashboard/recent-activity')
        ])

        setStats({
          totalUsers: statsResponse.data?.totalUsers ?? 0,
          totalStudents: statsResponse.data?.totalStudents ?? 0,
          totalRecruiters: statsResponse.data?.totalRecruiters ?? 0,
          totalAdmins: statsResponse.data?.totalAdmins ?? 0,
          totalResumeAnalyses:
            statsResponse.data?.totalResumeAnalyses ?? 0
        })

        setRecentActivity(
          Array.isArray(activityResponse.data)
            ? activityResponse.data
            : []
        )
      } catch (err) {
        console.error('Admin dashboard error:', err)
        setError(
          err.response?.data?.message ||
          'Unable to load dashboard data. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const formatDate = (dateValue) => {
    if (!dateValue) return '—'

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) return '—'

    return date.toLocaleString()
  }

  const goTo = (path) => {
    navigate(path)
  }

  return (
    <div className="admin-dashboard">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <div className="admin-brand-icon">R</div>
          <div>
            <h2>ResumeIQ</h2>
            <p>Admin Console</p>
          </div>
        </div>

        <div className="admin-sidebar-section">
          <p className="admin-sidebar-label">MAIN MENU</p>

          <button
            type="button"
            className="admin-nav-item active"
            onClick={() => goTo('/admin-dashboard')}
          >
            <span className="admin-nav-icon">▦</span>
            <span>Overview</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => goTo('/admin/users')}
          >
            <span className="admin-nav-icon">♙</span>
            <span>User Management</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => goTo('/admin/recruiters')}
          >
            <span className="admin-nav-icon">♧</span>
            <span>Recruiter Management</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => goTo('/admin/analytics')}
          >
            <span className="admin-nav-icon">▥</span>
            <span>Resume Analytics</span>
          </button>
        </div>

        <div className="admin-sidebar-bottom">
          <LogoutButton />
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main-content">

        <header className="admin-topbar">
          <div>
            <h1>Admin Overview</h1>
            <p>Monitor and manage your ResumeIQ platform.</p>
          </div>

          <div className="admin-topbar-right">
            <span className="admin-role-label">Administrator</span>
          </div>
        </header>

        {error && (
          <div className="admin-error-message">
            {error}
          </div>
        )}

        {/* STATISTICS */}
        <section className="admin-stats-grid">

          <div className="admin-stat-card">
            <div className="admin-stat-icon">♙</div>
            <p>Total Users</p>
            <h2>
              {loading ? '...' : stats.totalUsers}
            </h2>
            <span>Registered platform users</span>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon">🎓</div>
            <p>Total Students</p>
            <h2>
              {loading ? '...' : stats.totalStudents}
            </h2>
            <span>Student accounts</span>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon">💼</div>
            <p>Total Recruiters</p>
            <h2>
              {loading ? '...' : stats.totalRecruiters}
            </h2>
            <span>Recruiter accounts</span>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon">📄</div>
            <p>Resume Analyses</p>
            <h2>
              {loading ? '...' : stats.totalResumeAnalyses}
            </h2>
            <span>Total completed analyses</span>
          </div>

        </section>

        {/* PLATFORM OVERVIEW */}
        <section className="admin-overview-section">
          <div className="admin-section-heading">
            <div>
              <h2>Platform Overview</h2>
              <p>Current account distribution and platform activity.</p>
            </div>
          </div>

          <div className="admin-overview-grid">
            <div className="admin-overview-card">
              <span>Students</span>
              <strong>{loading ? '...' : stats.totalStudents}</strong>
            </div>

            <div className="admin-overview-card">
              <span>Recruiters</span>
              <strong>{loading ? '...' : stats.totalRecruiters}</strong>
            </div>

            <div className="admin-overview-card">
              <span>Administrators</span>
              <strong>{loading ? '...' : stats.totalAdmins}</strong>
            </div>
          </div>
        </section>

        {/* RECENT ACTIVITY */}
        <section className="admin-activity-section">
          <div className="admin-section-heading">
            <div>
              <h2>Recent Resume Activity</h2>
              <p>Latest resume analyses submitted by students.</p>
            </div>

            <button
              type="button"
              className="admin-view-all-button"
              onClick={() => goTo('/admin/analytics')}
            >
              View Analytics →
            </button>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Email</th>
                  <th>Analysis Date</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="3" className="admin-table-message">
                      Loading recent activity...
                    </td>
                  </tr>
                ) : recentActivity.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="admin-table-message">
                      No resume activity found.
                    </td>
                  </tr>
                ) : (
                  recentActivity.map((activity, index) => (
                    <tr key={activity.id ?? index}>
                      <td>
                        {activity.student_name || 'Unknown student'}
                      </td>
                      <td>
                        {activity.student_email || '—'}
                      </td>
                      <td>
                        {formatDate(activity.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  )
}

export default AdminDashboard
