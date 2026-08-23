import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import CampForm from '../components/CampForm.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { apiFetch, apiUpload, resolveImageUrl } from '../utils/api.js'
import './CampManager.css'

function CampManager() {
  const { token } = useAuth()
  const [camps, setCamps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  function loadCamps() {
    setLoading(true)
    apiFetch('/camps')
      .then(setCamps)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(loadCamps, [])

  async function handleCreate(formData) {
    setSubmitting(true)
    try {
      await apiUpload('/camps', { method: 'POST', formData, token })
      setShowAddForm(false)
      loadCamps()
    } finally {
      setSubmitting(false)
    }
  }

  async function handleUpdate(id, formData) {
    setSubmitting(true)
    try {
      await apiUpload(`/camps/${id}`, { method: 'PUT', formData, token })
      setEditingId(null)
      loadCamps()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="camp-manager-page">
      <Navbar />

      <main className="camp-manager-main">
        <div className="camp-manager-header">
          <h1 className="camp-manager-title">Manage Camps</h1>
          {!showAddForm && (
            <button className="camp-manager-add-btn" onClick={() => { setShowAddForm(true); setEditingId(null) }}>
              + Add new camp
            </button>
          )}
        </div>

        {showAddForm && (
          <CampForm
            onSubmit={handleCreate}
            onCancel={() => setShowAddForm(false)}
            submitting={submitting}
          />
        )}

        {loading && <div className="state-message">Loading camps…</div>}
        {error && <div className="state-message">{error}</div>}

        <div className="camp-manager-list">
          {camps.map((camp) =>
            editingId === camp.id ? (
              <CampForm
                key={camp.id}
                initialCamp={camp}
                onSubmit={(formData) => handleUpdate(camp.id, formData)}
                onCancel={() => setEditingId(null)}
                submitting={submitting}
              />
            ) : (
              <article className="camp-row" key={camp.id}>
                <div
                  className="camp-row__thumb"
                  style={resolveImageUrl(camp.imageUrl) ? { backgroundImage: `url(${resolveImageUrl(camp.imageUrl)})` } : undefined}
                >
                  {!camp.imageUrl && <span>No image</span>}
                </div>

                <div className="camp-row__info">
                  <h3>{camp.name}</h3>
                  <p>{camp.location} · {camp.type} · Sleeps {camp.capacity}</p>
                  <p className="camp-row__price">${camp.price}/night</p>
                </div>

                <button
                  className="camp-row__edit"
                  onClick={() => { setEditingId(camp.id); setShowAddForm(false) }}
                >
                  Edit
                </button>
              </article>
            )
          )}
        </div>
      </main>
    </div>
  )
}

export default CampManager