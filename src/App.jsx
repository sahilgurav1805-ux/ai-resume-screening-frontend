
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate
} from 'react-router-dom'

import Login from './Login'
import Register from './Register'
import Dashboard from './Dashboard'
import RecruiterDashboard from './RecruiterDashboard'
import AdminDashboard from './AdminDashboard'
import AdminUsers from './AdminUsers'
import RecruiterManagement from './RecruiterManagement'
import ProtectedRoute from './ProtectedRoute'
import ResumeAnalytics from './ResumeAnalytics'

function LoginPage() {
  const navigate = useNavigate()

  return (
    <Login
      onSwitchToRegister={() => navigate('/register')}
      onLoginSuccess={(data) => {
        if (data.role === 'STUDENT') {
          navigate('/dashboard')
        } else if (data.role === 'RECRUITER') {
          navigate('/recruiter-dashboard')
        } else if (data.role === 'ADMIN') {
          navigate('/admin-dashboard')
        } else {
          navigate('/login')
        }
      }}
    />
  )
}

function RegisterPage() {
  const navigate = useNavigate()

  return (
    <Register
      onSwitchToLogin={() => navigate('/login')}
      onRegisterSuccess={() => navigate('/login')}
    />
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <ResumeAnalytics />
            </ProtectedRoute>
          }
        />

        <Route
          path="/register"
          element={<RegisterPage />}
        />

        {/* STUDENT */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRole="STUDENT">
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* RECRUITER */}
        <Route
          path="/recruiter-dashboard"
          element={
            <ProtectedRoute allowedRole="RECRUITER">
              <RecruiterDashboard />
            </ProtectedRoute>
          }
        />

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* ADMIN USER MANAGEMENT */}
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminUsers />
            </ProtectedRoute>
          }
        />

        {/* ADMIN RECRUITER MANAGEMENT */}
        <Route
          path="/admin/recruiters"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <RecruiterManagement />
            </ProtectedRoute>
          }
        />

        {/* FALLBACK */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />

      </Routes>
    </BrowserRouter>
  )
}

export default App
