import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { apiFetch } from '../utils/api.js'
import './Bookings.css'

function Admin() {
  const { token } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actingId, setActingId] = useState(null)

  function loadBookings() {
    setLoading(true)
    apiFetch('/bookings', { token })
      .then(setBookings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(loadBookings, [token])

  async function handleApprove(id) {
    setActingId(id)
    try {
      await apiFetch(`/bookings/${id}/approve`, { method: 'PATCH', token })
      loadBookings()
    } catch (err) {
      alert(err.message)
    } finally {
      setActingId(null)
    }
  }

  return (
    <div className="bookings-page">
      <Navbar />

      <main className="bookings-main">
        <h1 className="bookings-title">All Booking Requests</h1>

        {loading && <div className="state-message">Loading requests…</div>}
        {error && <div className="state-message">{error}</div>}
        {!loading && !error && bookings.length === 0 && (
          <div className="state-message">No booking requests yet.</div>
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
                <p className="booking-card__meta">
                  {b.backpackQty} {b.backpackSize} · {b.campColor}{b.addRoaster ? ' · Charcoal roaster added' : ''}
                </p>
                {b.totalPrice != null && (
                  <p className="booking-card__total">Total: ${b.totalPrice.toFixed(2)}</p>
                )}
              </div>

              <div className="booking-card__side">
                <span className={`status-badge status-badge--${b.status}`}>{b.status}</span>
                <button
                  className="booking-card__approve"
                  disabled={b.status !== 'pending' || actingId === b.id}
                  onClick={() => handleApprove(b.id)}
                >
                  {actingId === b.id ? 'Approving…' : b.status === 'approved' ? 'Approved' : 'Approve'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  )
}

export default Admin
