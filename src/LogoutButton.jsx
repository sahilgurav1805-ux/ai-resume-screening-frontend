
import { useNavigate } from 'react-router-dom'

function LogoutButton() {
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('userName')

    navigate('/login', { replace: true })
  }

  return (
    <button
      type="button"
      className="logout-button"
      onClick={handleLogout}
    >
      <span className="logout-icon">↪</span>
      <span>Logout</span>
    </button>
  )
}

export default LogoutButton
