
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
    <button onClick={handleLogout}>
      Logout
    </button>
  )
}

export default LogoutButton
