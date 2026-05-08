import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <span className="navbar-user">
        {user.name}
        <span className="navbar-role">{user.role}</span>
      </span>
      <button className="btn-cancel" onClick={handleLogout}>
        Log out
      </button>
    </nav>
  )
}