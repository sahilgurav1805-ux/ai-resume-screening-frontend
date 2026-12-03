
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from './api/axiosConfig'
import LogoutButton from './LogoutButton'
import './AdminUsers.css'

function AdminUsers() {
  const navigate = useNavigate()

  const adminName =
    localStorage.getItem('userName') || 'Administrator'

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')

  const [updatingUserId, setUpdatingUserId] = useState(null)
  const [deletingUserId, setDeletingUserId] = useState(null)

  const [deleteTarget, setDeleteTarget] = useState(null)

  // Fetch all users
  const fetchUsers = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const response = await api.get('/api/admin/users')

      setUsers(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      console.error('Error fetching users:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load users. Please try again.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  // Filter and search users
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const name = String(user.name || '').toLowerCase()
      const email = String(user.email || '').toLowerCase()
      const search = searchTerm.toLowerCase()

      const matchesSearch =
        name.includes(search) || email.includes(search)

      const matchesRole =
        roleFilter === 'ALL' || user.role === roleFilter

      return matchesSearch && matchesRole
    })
  }, [users, searchTerm, roleFilter])

  // User statistics
  const userStats = useMemo(() => {
    return {
      total: users.length,
      students: users.filter(
        user => user.role === 'STUDENT'
      ).length,
      recruiters: users.filter(
        user => user.role === 'RECRUITER'
      ).length,
      admins: users.filter(
        user => user.role === 'ADMIN'
      ).length
    }
  }, [users])

  // Update user role
  const handleRoleChange = async (user, newRole) => {
    if (!newRole || newRole === user.role) return

    const previousRole = user.role

    try {
      setUpdatingUserId(user.id)
      setError('')
      setSuccess('')

      const response = await api.put(
        `/api/admin/users/${user.id}/role`,
        { role: newRole }
      )

      const updatedUser = response.data

      setUsers(previousUsers =>
        previousUsers.map(item =>
          item.id === user.id
            ? { ...item, ...updatedUser }
            : item
        )
      )

      setSuccess(
        `${user.name || user.email}'s role changed from ${previousRole} to ${newRole}.`
      )
    } catch (err) {
      console.error('Role update error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to update user role.'
      )
    } finally {
      setUpdatingUserId(null)
    }
  }

  // Delete user
  const handleDeleteUser = async () => {
    if (!deleteTarget) return

    const user = deleteTarget

    try {
      setDeletingUserId(user.id)
      setError('')
      setSuccess('')

      await api.delete(`/api/admin/users/${user.id}`)

      setUsers(previousUsers =>
        previousUsers.filter(item => item.id !== user.id)
      )

      setSuccess(
        `${user.name || user.email} was deleted successfully.`
      )

      setDeleteTarget(null)
    } catch (err) {
      console.error('Delete user error:', err)

      const status = err.response?.status

      if (status === 409) {
        setError(
          'This user cannot be deleted because they have related resume analysis records.'
        )
      } else if (status === 403) {
        setError(
          err.response?.data?.message ||
          'You cannot delete this account.'
        )
      } else {
        setError(
          err.response?.data?.message ||
          'Unable to delete user. Please try again.'
        )
      }

      setDeleteTarget(null)
    } finally {
      setDeletingUserId(null)
    }
  }

  const getInitial = (name, email) => {
    const value = name || email || 'U'
    return value.charAt(0).toUpperCase()
  }

  const formatRole = (role) => {
    if (!role) return 'Unknown'

    return role.charAt(0) + role.slice(1).toLowerCase()
  }

  return (
    <div className="admin-users-page">

      {/* Sidebar */}
      <aside className="admin-users-sidebar">

        <div className="admin-users-brand">
          <div className="admin-users-brand-icon">R</div>

          <div>
            <h2>ResumeIQ</h2>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <div className="admin-users-nav">
          <p className="admin-users-nav-heading">MAIN MENU</p>

          <button
            type="button"
            className="admin-users-nav-item"
            onClick={() => navigate('/admin-dashboard')}
          >
            <span>▦</span>
            Overview
          </button>

          <button
            type="button"
            className="admin-users-nav-item active"
          >
            <span>👥</span>
            User Management
          </button>

          <button
            type="button"
            className="admin-users-nav-item"
            onClick={() => navigate('/admin/recruiters')}
          >
            <span>💼</span>
            Recruiter Management
          </button>

          <button
            type="button"
            className="admin-users-nav-item"
            onClick={() => navigate('/admin/analytics')}
          >
            <span>📊</span>
            Resume Analytics
          </button>
        </div>

        <div className="admin-users-sidebar-footer">

          <div className="admin-users-profile">
            <div className="admin-users-avatar">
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

      {/* Main Content */}
      <main className="admin-users-main">

        {/* Header */}
        <header className="admin-users-header">

          <div>
            <span className="admin-users-eyebrow">
              ADMINISTRATION / USERS
            </span>

            <h1>User Management</h1>

            <p>
              Manage student accounts, recruiters and platform administrators.
            </p>
          </div>

          <button
            type="button"
            className="admin-users-refresh"
            onClick={() => fetchUsers(true)}
            disabled={loading || refreshing}
          >
            <span>↻</span>
            {refreshing ? 'Refreshing...' : 'Refresh Users'}
          </button>

        </header>

        {/* Alerts */}
        {error && (
          <div className="admin-users-alert error">
            <span>!</span>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setError('')}
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="admin-users-alert success">
            <span>✓</span>
            <p>{success}</p>

            <button
              type="button"
              onClick={() => setSuccess('')}
            >
              ×
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="admin-users-stats">

          <div className="admin-users-stat-card">
            <div className="admin-users-stat-icon purple">
              👥
            </div>

            <div>
              <span>Total Users</span>
              <h2>{loading ? '...' : userStats.total}</h2>
              <small>All registered accounts</small>
            </div>
          </div>

          <div className="admin-users-stat-card">
            <div className="admin-users-stat-icon blue">
              🎓
            </div>

            <div>
              <span>Students</span>
              <h2>{loading ? '...' : userStats.students}</h2>
              <small>Student accounts</small>
            </div>
          </div>

          <div className="admin-users-stat-card">
            <div className="admin-users-stat-icon orange">
              💼
            </div>

            <div>
              <span>Recruiters</span>
              <h2>{loading ? '...' : userStats.recruiters}</h2>
              <small>Recruiter accounts</small>
            </div>
          </div>

          <div className="admin-users-stat-card">
            <div className="admin-users-stat-icon green">
              🛡️
            </div>

            <div>
              <span>Administrators</span>
              <h2>{loading ? '...' : userStats.admins}</h2>
              <small>Admin accounts</small>
            </div>
          </div>

        </section>

        {/* User Table */}
        <section className="admin-users-content">

          <div className="admin-users-content-heading">

            <div>
              <h2>All Platform Users</h2>
              <p>
                View, search and manage registered users.
              </p>
            </div>

            <span className="admin-users-count">
              {filteredUsers.length} users
            </span>

          </div>

          {/* Filters */}
          <div className="admin-users-toolbar">

            <div className="admin-users-search">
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

            <div className="admin-users-filter">
              <label htmlFor="role-filter">Filter by role</label>

              <select
                id="role-filter"
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
              >
                <option value="ALL">All Roles</option>
                <option value="STUDENT">Students</option>
                <option value="RECRUITER">Recruiters</option>
                <option value="ADMIN">Administrators</option>
              </select>
            </div>

          </div>

          {/* Table */}
          <div className="admin-users-table-wrapper">

            {loading ? (
              <div className="admin-users-empty">
                <div className="admin-users-loader" />
                <h3>Loading users...</h3>
                <p>Please wait while we fetch user records.</p>
              </div>
            ) : error && users.length === 0 ? (
              <div className="admin-users-empty">
                <h3>Unable to load users</h3>
                <p>Check your connection and try refreshing.</p>

                <button
                  type="button"
                  onClick={() => fetchUsers()}
                >
                  Try Again
                </button>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="admin-users-empty">
                <div className="admin-users-empty-icon">⌕</div>
                <h3>No users found</h3>
                <p>
                  Try changing your search or role filter.
                </p>
              </div>
            ) : (

              <table className="admin-users-table">

                <thead>
                  <tr>
                    <th>USER</th>
                    <th>EMAIL ADDRESS</th>
                    <th>ROLE</th>
                    <th>CHANGE ROLE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map(user => (

                    <tr key={user.id}>

                      <td>
                        <div className="admin-users-user-cell">

                          <div className="admin-users-user-avatar">
                            {getInitial(user.name, user.email)}
                          </div>

                          <div>
                            <strong>
                              {user.name || 'Unnamed User'}
                            </strong>

                            <small>ID: #{user.id}</small>
                          </div>

                        </div>
                      </td>

                      <td className="admin-users-email">
                        {user.email}
                      </td>

                      <td>
                        <span
                          className={`admin-users-role ${String(user.role || '').toLowerCase()}`}
                        >
                          {formatRole(user.role)}
                        </span>
                      </td>

                      <td>
                        <select
                          className="admin-users-role-select"
                          value={user.role || ''}
                          disabled={
                            updatingUserId === user.id ||
                            deletingUserId === user.id ||
                            user.email?.toLowerCase() ===
                              localStorage.getItem('userEmail')?.toLowerCase()
                          }
                          onChange={e =>
                            handleRoleChange(user, e.target.value)
                          }
                        >
                          <option value="STUDENT">Student</option>
                          <option value="RECRUITER">Recruiter</option>
                          <option value="ADMIN">Admin</option>
                        </select>

                        {updatingUserId === user.id && (
                          <small className="admin-users-action-loading">
                            Updating...
                          </small>
                        )}
                      </td>

                      <td>
                        <button
                          type="button"
                          className="admin-users-delete"
                          disabled={
                            deletingUserId === user.id ||
                            user.email?.toLowerCase() ===
                              localStorage.getItem('userEmail')?.toLowerCase()
                          }
                          onClick={() => setDeleteTarget(user)}
                        >
                          {deletingUserId === user.id
                            ? 'Deleting...'
                            : 'Delete'}
                        </button>
                      </td>

                    </tr>

                  ))}
                </tbody>

              </table>

            )}

          </div>

          <div className="admin-users-table-footer">
            Showing {filteredUsers.length} of {users.length} users
          </div>

        </section>

        <footer className="admin-users-footer">
          ResumeIQ Admin Panel · User Management
        </footer>

      </main>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="admin-users-modal-overlay"
          onMouseDown={e => {
            if (e.target === e.currentTarget) {
              setDeleteTarget(null)
            }
          }}
        >
          <div
            className="admin-users-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-user-title"
          >

            <div className="admin-users-modal-icon">
              !
            </div>

            <h2 id="delete-user-title">Delete User?</h2>

            <p>
              Are you sure you want to delete
              {' '}
              <strong>
                {deleteTarget.name || deleteTarget.email}
              </strong>
              ?
            </p>

            <p className="admin-users-modal-warning">
              This action cannot be undone. Users with resume analysis
              history may not be eligible for deletion.
            </p>

            <div className="admin-users-modal-actions">

              <button
                type="button"
                className="admin-users-cancel"
                onClick={() => setDeleteTarget(null)}
                disabled={deletingUserId !== null}
              >
                Cancel
              </button>

              <button
                type="button"
                className="admin-users-confirm-delete"
                onClick={handleDeleteUser}
                disabled={deletingUserId !== null}
              >
                {deletingUserId !== null
                  ? 'Deleting...'
                  : 'Yes, Delete User'}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  )
}

export default AdminUsers
