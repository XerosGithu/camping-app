import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import DeleteAccountModal from './DeleteAccountModal.jsx'
import './Navbar.css'

function Navbar() {
  const { user, logout, deleteAccount } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  function handleLogout() {
    logout()
    navigate('/login')
  }

  async function handleDeleteAccount(password) {
    await deleteAccount(password)
    setShowDeleteModal(false)
    navigate('/')
  }

  return (
    <div className="navbar">
      <Link to="/search" className="navbar__brand">Pinecone Camps</Link>

      <div className="navbar__links">
        <button
          className="navbar__theme-toggle"
          onClick={toggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {theme === 'light' ? (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="4.5" />
              <path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" strokeLinecap="round" />
            </svg>
          )}
        </button>

        {!user && (
          <>
            <Link to="/login" className="navbar__btn navbar__btn--ghost">Login</Link>
            <Link to="/register" className="navbar__btn navbar__btn--solid">Register</Link>
          </>
        )}

        {user && user.role === 'admin' && (
          <>
            <span className="navbar__greeting">Hi, {user.firstName}</span>
            <Link to="/admin" className="navbar__btn navbar__btn--ghost">Admin</Link>
            <Link to="/admin/camps" className="navbar__btn navbar__btn--ghost">Manage Camps</Link>
            <button className="navbar__btn navbar__btn--ghost" onClick={handleLogout}>Log out</button>
            <button className="navbar__btn navbar__btn--danger" onClick={() => setShowDeleteModal(true)}>
              Delete account
            </button>
          </>
        )}

        {user && user.role === 'user' && (
          <>
            <span className="navbar__greeting">Hi, {user.firstName}</span>
            <Link to="/my-bookings" className="navbar__btn navbar__btn--ghost">My Bookings</Link>
            <Link to="/rental-history" className="navbar__btn navbar__btn--ghost">History</Link>
            <button className="navbar__btn navbar__btn--ghost" onClick={handleLogout}>Log out</button>
            <button className="navbar__btn navbar__btn--danger" onClick={() => setShowDeleteModal(true)}>
              Delete account
            </button>
          </>
        )}
      </div>

      {showDeleteModal && (
        <DeleteAccountModal
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDeleteAccount}
        />
      )}
    </div>
  )
}

export default Navbar