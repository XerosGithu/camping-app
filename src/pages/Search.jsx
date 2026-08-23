import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import BookingModal from '../components/BookingModal.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { apiFetch, resolveImageUrl } from '../utils/api.js'
import './Search.css'

import cedar from '../assets/images/camps/Cedar.jpg'
import whispering from '../assets/images/camps/Whispering.jpg'
import riverside from '../assets/images/camps/Riverside.jpg'
import golden from '../assets/images/camps/Golden.jpg'
import pinecrest from '../assets/images/camps/Pinecrest.jpg'
import stargazer from '../assets/images/camps/Stargazer.jpg'
import aspen from '../assets/images/camps/Aspen.jpg'
import lakeside from '../assets/images/camps/Lakeside.jpg'

// Fallback photos for the original seeded camps, keyed by name (matched by
// server/seed.js), used only until an admin uploads a real image for them.
const FALLBACK_IMAGES_BY_NAME = {
  'Cedar Hollow Tent Site': cedar,
  'Whispering Pines Cabin': whispering,
  'Riverside RV Pad #4': riverside,
  'Golden Meadow Yurt': golden,
  'Pinecrest Backcountry Tent': pinecrest,
  'Stargazer Cabin': stargazer,
  'Aspen Grove RV Site': aspen,
  'Lakeside Yurt Retreat': lakeside,
}

function campPhoto(camp) {
  return resolveImageUrl(camp.imageUrl) || FALLBACK_IMAGES_BY_NAME[camp.name] || null
}

const TYPE_FILTERS = ['All', 'Tent', 'Cabin', 'RV', 'Yurt']

function Search() {
  const { user, token } = useAuth()
  const navigate = useNavigate()

  const [camps, setCamps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')
  const [activeType, setActiveType] = useState('All')
  const [maxPrice, setMaxPrice] = useState(300)
  const [requestedIds, setRequestedIds] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [bookingCamp, setBookingCamp] = useState(null) // camp currently being booked, or null

  useEffect(() => {
    apiFetch('/camps')
      .then((data) => {
        setCamps(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  const filtered = useMemo(() => {
    return camps.filter((camp) => {
      const matchesQuery =
        camp.name.toLowerCase().includes(query.toLowerCase()) ||
        camp.location.toLowerCase().includes(query.toLowerCase())
      const matchesType = activeType === 'All' || camp.type === activeType
      const matchesPrice = camp.price <= maxPrice
      return matchesQuery && matchesType && matchesPrice
    })
  }, [camps, query, activeType, maxPrice])

  function handleRentClick(camp) {
    if (!user) {
      navigate('/login')
      return
    }
    setBookingCamp(camp)
  }

  // Called by BookingModal once the form passes validation.
  // Returns true on success so the modal can advance to the confirmation step.
  async function handleBookingConfirm(bookingDetails) {
    setSubmitting(true)
    try {
      await apiFetch('/bookings', {
        method: 'POST',
        token,
        body: { campId: bookingCamp.id, ...bookingDetails },
      })
      setRequestedIds((prev) => [...prev, bookingCamp.id])
      return true
    } catch (err) {
      alert(err.message)
      return false
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="search-page">
      <Navbar />

      <header className="search-header">
        <div className="search-header__top">
          <span className="search-header__count">
            {loading ? 'Loading…' : `${filtered.length} site${filtered.length === 1 ? '' : 's'} found`}
          </span>
        </div>

        <div className="search-bar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            placeholder="Search by camp name or location…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="filters">
          <div className="filter-chips">
            {TYPE_FILTERS.map((type) => (
              <button
                key={type}
                className={`chip ${activeType === type ? 'chip--active' : ''}`}
                onClick={() => setActiveType(type)}
              >
                {type}
              </button>
            ))}
          </div>

          <label className="price-filter">
            <span>Max ${maxPrice}/night</span>
            <input
              type="range"
              min="20"
              max="300"
              step="10"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />
          </label>
        </div>
      </header>

      <main className="results">
        {error && (
          <div className="state-message">
            Couldn't reach the server. Make sure the backend is running on port 5000.
          </div>
        )}

        {!error && loading && <div className="state-message">Fetching campsites…</div>}

        {!error && !loading && filtered.length === 0 && (
          <div className="state-message">No sites match those filters. Try widening your search.</div>
        )}

        <div className="camp-grid">
          {filtered.map((camp) => {
            const isRequested = requestedIds.includes(camp.id)
            return (
              <article className="camp-card" key={camp.id}>
                <div
                  className={`camp-card__photo camp-card__photo--${camp.type.toLowerCase()}`}
                  style={campPhoto(camp) ? { backgroundImage: `url(${campPhoto(camp)})` } : undefined}
                >
                  <span className="camp-card__type">{camp.type}</span>
                </div>
                <div className="camp-card__body">
                  <h3>{camp.name}</h3>
                  <p className="camp-card__location">{camp.location}</p>
                  <p className="camp-card__meta">Sleeps {camp.capacity} · {camp.amenities.join(' · ')}</p>
                  <div className="camp-card__footer">
                    <span className="camp-card__price">
                      ${camp.price}<span>/night</span>
                    </span>
                    <button
                      className="camp-card__rent"
                      disabled={isRequested || !camp.available}
                      onClick={() => handleRentClick(camp)}
                    >
                      {!camp.available ? 'Unavailable' : isRequested ? 'Requested ✓' : 'Rent'}
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </main>

      {bookingCamp && (
        <BookingModal
          camp={bookingCamp}
          submitting={submitting}
          onConfirm={handleBookingConfirm}
          onClose={() => setBookingCamp(null)}
        />
      )}
    </div>
  )
}

export default Search
