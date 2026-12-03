
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from './api/axiosConfig'
import LogoutButton from './LogoutButton'
import './RecruiterManagement.css'

function RecruiterManagement() {
  const navigate = useNavigate()
  const adminName = localStorage.getItem('userName') || 'Administrator'

  const [recruiters, setRecruiters] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [updatingId, setUpdatingId] = useState(null)
  const [statusTarget, setStatusTarget] = useState(null)

  // Handle boolean values returned as true/false or 1/0.
  const isEnabled = (value) =>
    value === true || value === 1 || value === '1'

  // Fetch recruiters from backend.
  const fetchRecruiters = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')
      setSuccess('')

      const response = await api.get('/api/admin/recruiters')

      setRecruiters(
        Array.isArray(response.data) ? response.data : []
      )
    } catch (err) {
      console.error('Error fetching recruiters:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load recruiters. Please try again.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchRecruiters()
  }, [])

  // Recruiter statistics.
  const recruiterStats = useMemo(() => {
    const active = recruiters.filter(
      recruiter => isEnabled(recruiter.enabled)
    ).length

    return {
      total: recruiters.length,
      active,
      inactive: recruiters.length - active
    }
  }, [recruiters])

  // Search and status filtering.
  const filteredRecruiters = useMemo(() => {
    return recruiters.filter(recruiter => {
      const name = String(recruiter.name || '').toLowerCase()
      const email = String(recruiter.email || '').toLowerCase()
      const search = searchTerm.trim().toLowerCase()

      const enabled = isEnabled(recruiter.enabled)

      const matchesSearch =
        name.includes(search) || email.includes(search)

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && enabled) ||
        (statusFilter === 'INACTIVE' && !enabled)

      return matchesSearch && matchesStatus
    })
  }, [recruiters, searchTerm, statusFilter])

  // Activate or deactivate recruiter.
  const handleStatusChange = async () => {
    if (!statusTarget) return

    const recruiter = statusTarget
    const newStatus = !isEnabled(recruiter.enabled)

    try {
      setUpdatingId(recruiter.id)
      setError('')
      setSuccess('')

      const response = await api.put(
        `/api/admin/recruiters/${recruiter.id}/status`,
        { enabled: newStatus }
      )

      const updatedRecruiter = response.data

      setRecruiters(previous =>
        previous.map(item =>
          item.id === recruiter.id
            ? { ...item, ...updatedRecruiter }
            : item
        )
      )

      setSuccess(
        `${recruiter.name || recruiter.email} has been ${
          newStatus ? 'activated' : 'deactivated'
        } successfully.`
      )

      setStatusTarget(null)
    } catch (err) {
      console.error('Recruiter status update error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to update recruiter status. Please try again.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const getInitial = (name, email) => {
    const value = name || email || 'R'
    return value.charAt(0).toUpperCase()
  }

  return (
    <div className="recruiter-management-page">

      {/* SIDEBAR */}
      <aside className="recruiter-management-sidebar">

        <div className="recruiter-management-brand">
          <div className="recruiter-management-brand-icon">
            R
          </div>

          <div>
            <h2>ResumeIQ</h2>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <div className="recruiter-management-nav">
          <p className="recruiter-management-nav-heading">
            MAIN MENU
          </p>

          <button
            type="button"
            className="recruiter-management-nav-item"
            onClick={() => navigate('/admin-dashboard')}
          >
            <span>▦</span>
            Overview
          </button>

          <button
            type="button"
            className="recruiter-management-nav-item"
            onClick={() => navigate('/admin/users')}
          >
            <span>👥</span>
            User Management
          </button>

          <button
            type="button"
            className="recruiter-management-nav-item active"
          >
            <span>💼</span>
            Recruiter Management
          </button>

          <button
            type="button"
            className="recruiter-management-nav-item"
            onClick={() => navigate('/admin/analytics')}
          >
            <span>📊</span>
            Resume Analytics
          </button>
        </div>

        <div className="recruiter-management-sidebar-footer">

          <div className="recruiter-management-profile">
            <div className="recruiter-management-avatar">
              {getInitial(adminName)}
            </div>

            <div>
              <strong>{adminName}</strong>
              <small>System Administrator</small>
            </div>
          </div>

          <LogoutButton />

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="recruiter-management-main">

        {/* HEADER */}
        <header className="recruiter-management-header">

          <div>
            <span className="recruiter-management-eyebrow">
              ADMINISTRATION / RECRUITERS
            </span>

            <h1>Recruiter Management</h1>

            <p>
              Manage recruiter accounts and control platform access.
            </p>
          </div>

          <button
            type="button"
            className="recruiter-management-refresh"
            onClick={() => fetchRecruiters(true)}
            disabled={loading || refreshing}
          >
            <span>↻</span>
            {refreshing ? 'Refreshing...' : 'Refresh Recruiters'}
          </button>

        </header>

        {/* ALERTS */}
        {error && (
          <div className="recruiter-management-alert error">
            <span>!</span>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="recruiter-management-alert success">
            <span>✓</span>
            <p>{success}</p>

            <button
              type="button"
              onClick={() => setSuccess('')}
              aria-label="Dismiss success message"
            >
              ×
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <section className="recruiter-management-stats">

          <div className="recruiter-management-stat-card">
            <div className="recruiter-management-stat-icon purple">
              💼
            </div>

            <div>
              <span>Total Recruiters</span>
              <h2>{loading ? '...' : recruiterStats.total}</h2>
              <small>Registered recruiter accounts</small>
            </div>
          </div>

          <div className="recruiter-management-stat-card">
            <div className="recruiter-management-stat-icon green">
              ✓
            </div>

            <div>
              <span>Active Recruiters</span>
              <h2>{loading ? '...' : recruiterStats.active}</h2>
              <small>Accounts with platform access</small>
            </div>
          </div>

          <div className="recruiter-management-stat-card">
            <div className="recruiter-management-stat-icon red">
              ⊘
            </div>

            <div>
              <span>Inactive Recruiters</span>
              <h2>{loading ? '...' : recruiterStats.inactive}</h2>
              <small>Accounts with access disabled</small>
            </div>
          </div>

        </section>

        {/* RECRUITER TABLE */}
        <section className="recruiter-management-content">

          <div className="recruiter-management-content-heading">

            <div>
              <h2>All Recruiters</h2>
              <p>
                Search recruiter accounts and manage their access.
              </p>
            </div>

            <span className="recruiter-management-count">
              {filteredRecruiters.length} recruiters
            </span>

          </div>

          {/* TOOLBAR */}
          <div className="recruiter-management-toolbar">

            <div className="recruiter-management-search">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            <div className="recruiter-management-filter">
              <label htmlFor="recruiter-status-filter">
                Account status
              </label>

              <select
                id="recruiter-status-filter"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Recruiters</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>

          </div>

          {/* TABLE */}
          <div className="recruiter-management-table-wrapper">

            {loading ? (
              <div className="recruiter-management-empty">
                <div className="recruiter-management-loader" />
                <h3>Loading recruiters...</h3>
                <p>Please wait while we fetch recruiter records.</p>
              </div>
            ) : error && recruiters.length === 0 ? (
              <div className="recruiter-management-empty">
                <h3>Unable to load recruiters</h3>
                <p>Check your connection and try refreshing.</p>

                <button
                  type="button"
                  onClick={() => fetchRecruiters()}
                >
                  Try Again
                </button>
              </div>
            ) : filteredRecruiters.length === 0 ? (
              <div className="recruiter-management-empty">
                <div className="recruiter-management-empty-icon">
                  ⌕
                </div>

                <h3>No recruiters found</h3>
                <p>
                  Try changing your search or status filter.
                </p>
              </div>
            ) : (
              <table className="recruiter-management-table">

                <thead>
                  <tr>
                    <th>RECRUITER</th>
                    <th>EMAIL ADDRESS</th>
                    <th>ACCOUNT STATUS</th>
                    <th>ACCOUNT ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRecruiters.map(recruiter => {
                    const enabled = isEnabled(recruiter.enabled)

                    return (
                      <tr key={recruiter.id}>

                        <td>
                          <div className="recruiter-management-user-cell">

                            <div className="recruiter-management-user-avatar">
                              {getInitial(recruiter.name, recruiter.email)}
                            </div>

                            <div>
                              <strong>
                                {recruiter.name || 'Unnamed Recruiter'}
                              </strong>

                              <small>ID: #{recruiter.id}</small>
                            </div>

                          </div>
                        </td>

                        <td className="recruiter-management-email">
                          {recruiter.email}
                        </td>

                        <td>
                          <span
                            className={`recruiter-management-status ${
                              enabled ? 'active' : 'inactive'
                            }`}
                          >
                            <span className="recruiter-management-status-dot" />
                            {enabled ? 'Active' : 'Inactive'}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className={`recruiter-management-action ${
                              enabled ? 'deactivate' : 'activate'
                            }`}
                            disabled={updatingId === recruiter.id}
                            onClick={() => setStatusTarget(recruiter)}
                          >
                            {updatingId === recruiter.id
                              ? 'Updating...'
                              : enabled
                                ? 'Deactivate'
                                : 'Activate'}
                          </button>
                        </td>

                      </tr>
                    )
                  })}
                </tbody>

              </table>
            )}

          </div>

          <div className="recruiter-management-table-footer">
            Showing {filteredRecruiters.length} of {recruiters.length} recruiters
          </div>

        </section>

        <footer className="recruiter-management-footer">
          ResumeIQ Admin Panel · Recruiter Management
        </footer>

      </main>

      {/* STATUS CONFIRMATION MODAL */}
      {statusTarget && (
        <div
          className="recruiter-management-modal-overlay"
          onMouseDown={e => {
            if (e.target === e.currentTarget && updatingId === null) {
              setStatusTarget(null)
            }
          }}
        >
          <div
            className="recruiter-management-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="recruiter-status-title"
          >

            <div
              className={`recruiter-management-modal-icon ${
                isEnabled(statusTarget.enabled) ? 'warning' : 'success'
              }`}
            >
              {isEnabled(statusTarget.enabled) ? '!' : '✓'}
            </div>

            <h2 id="recruiter-status-title">
              {isEnabled(statusTarget.enabled)
                ? 'Deactivate Recruiter?'
                : 'Activate Recruiter?'}
            </h2>

            <p>
              Are you sure you want to{' '}
              <strong>
                {isEnabled(statusTarget.enabled) ? 'deactivate' : 'activate'}
              </strong>{' '}
              <strong>
                {statusTarget.name || statusTarget.email}
              </strong>?
            </p>

            <p className="recruiter-management-modal-warning">
              {isEnabled(statusTarget.enabled)
                ? 'This recruiter will lose access to protected recruiter features until their account is reactivated.'
                : 'This recruiter will regain access to protected recruiter features.'}
            </p>

            <div className="recruiter-management-modal-actions">

              <button
                type="button"
                className="recruiter-management-cancel"
                onClick={() => setStatusTarget(null)}
                disabled={updatingId !== null}
              >
                Cancel
              </button>

              <button
                type="button"
                className={`recruiter-management-confirm ${
                  isEnabled(statusTarget.enabled) ? 'danger' : 'success'
                }`}
                onClick={handleStatusChange}
                disabled={updatingId !== null}
              >
                {updatingId !== null
                  ? 'Updating...'
                  : isEnabled(statusTarget.enabled)
                    ? 'Yes, Deactivate'
                    : 'Yes, Activate'}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  )
}

export default RecruiterManagement
