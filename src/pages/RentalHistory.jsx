import { useEffect, useMemo, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { apiFetch } from '../utils/api.js'
import './RentalHistory.css'

const ROASTER_PRICE = 4.99

function RentalHistory() {
  const { token } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    apiFetch('/bookings/mine', { token })
      .then(setBookings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [token])

  // Only approved requests count as an actual completed rental.
  const rented = useMemo(() => bookings.filter((b) => b.status === 'approved'), [bookings])

  return (
    <div className="history-page">
      <Navbar />

      <main className="history-main">
        <h1 className="history-title">Rental History</h1>
        <p className="history-subtitle">A receipt for every camp you've rented</p>

        {loading && <div className="state-message">Loading your history…</div>}
        {error && <div className="state-message">{error}</div>}
        {!loading && !error && rented.length === 0 && (
          <div className="state-message">No completed rentals yet — approved bookings will show up here.</div>
        )}

        <div className="receipt-list">
          {rented.map((b) => {
            const campSubtotal = (b.totalPrice || 0) - (b.addRoaster ? ROASTER_PRICE : 0)
            const perNight = b.nights ? campSubtotal / b.nights : campSubtotal

            return (
              <article className="receipt" key={b.id}>
                <div className="receipt__header">
                  <h3>{b.campName}</h3>
                  <span className="receipt__date">Arrived {b.arrivalDate}</span>
                </div>

                <p className="receipt__stay">
                  {b.nights} night{b.nights === 1 ? '' : 's'}
                </p>

                <div className="receipt__divider" />

                <div className="receipt__line">
                  <span>Camp rental ({b.nights} × ${perNight.toFixed(2)})</span>
                  <span>${campSubtotal.toFixed(2)}</span>
                </div>

                {b.addRoaster && (
                  <div className="receipt__line">
                    <span>Charcoal roaster</span>
                    <span>${ROASTER_PRICE.toFixed(2)}</span>
                  </div>
                )}

                <div className="receipt__divider" />

                <div className="receipt__line receipt__line--total">
                  <span>Total</span>
                  <span>${(b.totalPrice || 0).toFixed(2)}</span>
                </div>

                <div className="receipt__gear">
                  <span className="receipt__gear-label">Gear</span>
                  <span>{b.backpackQty} × {b.backpackSize} backpack{b.backpackQty === 1 ? '' : 's'} · {b.campColor} camp</span>
                </div>

                <div className="receipt__guest">
                  {b.firstName} {b.lastName} · {b.phone} · {b.email}
                </div>
              </article>
            )
          })}
        </div>
      </main>
    </div>
  )
}

export default RentalHistory
