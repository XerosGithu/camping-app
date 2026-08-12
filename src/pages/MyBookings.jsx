import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { apiFetch } from '../utils/api.js'
import './Bookings.css'

function MyBookings() {
  const { token } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  function loadBookings() {
    setLoading(true)
    apiFetch('/bookings/mine', { token })
      .then(setBookings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(loadBookings, [token])

  async function handleCancel(id) {
    setCancellingId(id)
    try {
      await apiFetch(`/bookings/${id}/cancel`, { method: 'PATCH', token })
      loadBookings()
    } catch (err) {
      alert(err.message)
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="bookings-page">
      <Navbar />

      <main className="bookings-main">
        <h1 className="bookings-title">My Bookings</h1>

        {loading && <div className="state-message">Loading your bookings…</div>}
        {error && <div className="state-message">{error}</div>}
        {!loading && !error && bookings.length === 0 && (
          <div className="state-message">You haven't requested any camps yet.</div>
        )}

        <div className="bookings-list">
          {bookings.map((b) => (
            <article className="booking-card" key={b.id}>
              <div className="booking-card__main">
                <h3>{b.campName}</h3>
                <p className="booking-card__meta">
                  {b.nights} night{b.nights === 1 ? '' : 's'} · arriving {b.arrivalDate}
                </p>
                <p className="booking-card__meta">{b.firstName} {b.lastName} · {b.phone} · {b.email}</p>
              </div>

              <div className="booking-card__side">
                <span className={`status-badge status-badge--${b.status}`}>{b.status}</span>
                <button
                  className="booking-card__cancel"
                  disabled={b.status === 'cancelled' || cancellingId === b.id}
                  onClick={() => handleCancel(b.id)}
                >
                  {cancellingId === b.id ? 'Cancelling…' : b.status === 'cancelled' ? 'Cancelled' : 'Cancel'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  )
}

export default MyBookings
