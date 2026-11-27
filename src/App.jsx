import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import Login from './Login'
import Register from './Register'
import Dashboard from './Dashboard'
import RecruiterDashboard from './RecruiterDashboard'
import ProtectedRoute from './ProtectedRoute'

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
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

<Route
  path="/dashboard"
  element={
    <ProtectedRoute allowedRole="STUDENT">
      <Dashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/recruiter-dashboard"
  element={
    <ProtectedRoute allowedRole="RECRUITER">
      <RecruiterDashboard />
    </ProtectedRoute>
  }
/>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App