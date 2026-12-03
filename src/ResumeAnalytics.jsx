
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts'

import api from './api/axiosConfig'
import LogoutButton from './LogoutButton'
import './ResumeAnalytics.css'

function ResumeAnalytics() {
  const navigate = useNavigate()

  const [summary, setSummary] = useState({
    total_analyses: 0,
    unique_students: 0,
    average_analyses_per_student: 0
  })

  const [monthlyData, setMonthlyData] = useState([])
  const [topStudents, setTopStudents] = useState([])
  const [records, setRecords] = useState([])

  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      setError('')

      const [
        summaryResponse,
        monthlyResponse,
        topStudentsResponse,
        recordsResponse
      ] = await Promise.all([
        api.get('/api/admin/analytics/summary'),
        api.get('/api/admin/analytics/monthly'),
        api.get('/api/admin/analytics/top-students'),
        api.get('/api/admin/analytics/records')
      ])

      setSummary({
        total_analyses: Number(
          summaryResponse.data?.total_analyses ?? 0
        ),
        unique_students: Number(
          summaryResponse.data?.unique_students ?? 0
        ),
        average_analyses_per_student: Number(
          summaryResponse.data?.average_analyses_per_student ?? 0
        )
      })

      setMonthlyData(
        Array.isArray(monthlyResponse.data)
          ? monthlyResponse.data.map((item) => ({
              month: item.month,
              total_analyses: Number(item.total_analyses ?? 0)
            }))
          : []
      )

      setTopStudents(
        Array.isArray(topStudentsResponse.data)
          ? topStudentsResponse.data
          : []
      )

      setRecords(
        Array.isArray(recordsResponse.data)
          ? recordsResponse.data
          : []
      )
    } catch (err) {
      console.error('Resume analytics error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load analytics. Please check your connection and try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const formatMonth = (monthValue) => {
    if (!monthValue) return ''

    const date = new Date(`${monthValue}-01T00:00:00`)

    if (Number.isNaN(date.getTime())) return monthValue

    return date.toLocaleDateString('en-IN', {
      month: 'short',
      year: '2-digit'
    })
  }

  const formatDate = (dateValue) => {
    if (!dateValue) return '—'

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) return '—'

    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const filteredRecords = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    if (!search) return records

    return records.filter((record) => {
      const studentName = String(
        record.student_name || ''
      ).toLowerCase()

      const studentEmail = String(
        record.student_email || ''
      ).toLowerCase()

      const analysisId = String(
        record.analysis_id || ''
      ).toLowerCase()

      return (
        studentName.includes(search) ||
        studentEmail.includes(search) ||
        analysisId.includes(search)
      )
    })
  }, [records, searchTerm])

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
            className="admin-nav-item"
            onClick={() => navigate('/admin-dashboard')}
          >
            <span className="admin-nav-icon">▦</span>
            <span>Overview</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate('/admin/users')}
          >
            <span className="admin-nav-icon">♙</span>
            <span>User Management</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate('/admin/recruiters')}
          >
            <span className="admin-nav-icon">♧</span>
            <span>Recruiter Management</span>
          </button>

          <button
            type="button"
            className="admin-nav-item active"
            onClick={() => navigate('/admin/analytics')}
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
      <main className="admin-main-content resume-analytics-main">

        <header className="admin-topbar">
          <div>
            <h1>Resume Analytics</h1>
            <p>Understand resume analysis activity across ResumeIQ.</p>
          </div>

          <button
            type="button"
            className="analytics-refresh-button"
            onClick={fetchAnalytics}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : '↻ Refresh Data'}
          </button>
        </header>

        {error && (
          <div className="admin-error-message">
            {error}
          </div>
        )}

        {/* SUMMARY CARDS */}
        <section className="analytics-summary-grid">

          <div className="analytics-summary-card">
            <div className="analytics-card-icon">📄</div>
            <p>Total Resume Analyses</p>
            <h2>
              {loading ? '...' : summary.total_analyses}
            </h2>
            <span>All recorded analyses</span>
          </div>

          <div className="analytics-summary-card">
            <div className="analytics-card-icon">🎓</div>
            <p>Unique Students</p>
            <h2>
              {loading ? '...' : summary.unique_students}
            </h2>
            <span>Students with analysis records</span>
          </div>

          <div className="analytics-summary-card">
            <div className="analytics-card-icon">📊</div>
            <p>Average Analyses</p>
            <h2>
              {loading
                ? '...'
                : summary.average_analyses_per_student.toFixed(2)}
            </h2>
            <span>Analyses per student</span>
          </div>

        </section>

        {/* MONTHLY CHART */}
        <section className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h2>Monthly Analysis Trends</h2>
              <p>Resume analyses recorded month by month.</p>
            </div>
          </div>

          <div className="analytics-chart-container">
            {loading ? (
              <div className="analytics-empty-state">
                Loading monthly data...
              </div>
            ) : monthlyData.length === 0 ? (
              <div className="analytics-empty-state">
                No monthly analysis data available yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyData}
                  margin={{
                    top: 15,
                    right: 20,
                    left: 0,
                    bottom: 10
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#30303b"
                  />

                  <XAxis
                    dataKey="month"
                    tickFormatter={formatMonth}
                    stroke="#a1a1aa"
                    tick={{ fill: '#a1a1aa', fontSize: 12 }}
                  />

                  <YAxis
                    allowDecimals={false}
                    stroke="#a1a1aa"
                    tick={{ fill: '#a1a1aa', fontSize: 12 }}
                  />

                  <Tooltip
                    labelFormatter={formatMonth}
                    contentStyle={{
                      backgroundColor: '#18181f',
                      border: '1px solid #393945',
                      borderRadius: '10px',
                      color: '#ffffff'
                    }}
                  />

                  <Bar
                    dataKey="total_analyses"
                    name="Resume Analyses"
                    fill="#8b5cf6"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={55}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* TOP STUDENTS */}
        <section className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h2>Top 5 Students</h2>
              <p>Students ranked by total resume analyses.</p>
            </div>
          </div>

          {loading ? (
            <div className="analytics-empty-state">
              Loading student data...
            </div>
          ) : topStudents.length === 0 ? (
            <div className="analytics-empty-state">
              No student analysis records found.
            </div>
          ) : (
            <div className="analytics-top-students">
              {topStudents.map((student, index) => (
                <div
                  className="analytics-student-row"
                  key={student.student_id ?? index}
                >
                  <div className="analytics-student-rank">
                    {index + 1}
                  </div>

                  <div className="analytics-student-info">
                    <strong>
                      {student.student_name || 'Unknown student'}
                    </strong>
                    <span>
                      {student.student_email || '—'}
                    </span>
                  </div>

                  <div className="analytics-student-count">
                    <strong>{student.total_analyses ?? 0}</strong>
                    <span>analyses</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ANALYSIS RECORDS */}
        <section className="analytics-panel analytics-records-panel">
          <div className="analytics-panel-heading analytics-records-heading">
            <div>
              <h2>Analysis Records</h2>
              <p>Latest resume analysis records.</p>
            </div>

            <input
              type="text"
              className="analytics-search-input"
              placeholder="Search student, email or ID..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table analytics-records-table">
              <thead>
                <tr>
                  <th>Analysis ID</th>
                  <th>Student Name</th>
                  <th>Email</th>
                  <th>Analysis Date</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" className="admin-table-message">
                      Loading analysis records...
                    </td>
                  </tr>
                ) : filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="admin-table-message">
                      {searchTerm
                        ? 'No matching records found.'
                        : 'No analysis records available.'}
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((record, index) => (
                    <tr key={record.analysis_id ?? index}>
                      <td>#{record.analysis_id}</td>
                      <td>
                        {record.student_name || 'Unknown student'}
                      </td>
                      <td>
                        {record.student_email || '—'}
                      </td>
                      <td>
                        {formatDate(record.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="analytics-records-footer">
            Showing {filteredRecords.length} of {records.length} records
          </div>
        </section>

      </main>
    </div>
  )
}

export default ResumeAnalytics
