
import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')

  // Check whether the user is logged in
  if (!token) {
    return <Navigate to="/login" replace />
  }

  // Check whether the user has the required role
  if (role !== allowedRole) {

    if (role === 'STUDENT') {
      return <Navigate to="/dashboard" replace />
    }

    if (role === 'RECRUITER') {
      return <Navigate to="/recruiter-dashboard" replace />
    }

    if (role === 'ADMIN') {
      return <Navigate to="/admin-dashboard" replace />
    }

    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute
