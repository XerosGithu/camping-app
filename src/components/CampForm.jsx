import { useState } from 'react'
import { resolveImageUrl } from '../utils/api.js'
import './CampForm.css'

const TYPES = ['Tent', 'Cabin', 'RV', 'Yurt']

function CampForm({ initialCamp, onSubmit, onCancel, submitting }) {
  const isEditing = Boolean(initialCamp)

  const [name, setName] = useState(initialCamp?.name || '')
  const [location, setLocation] = useState(initialCamp?.location || '')
  const [type, setType] = useState(initialCamp?.type || 'Tent')
  const [price, setPrice] = useState(initialCamp?.price ?? '')
  const [capacity, setCapacity] = useState(initialCamp?.capacity ?? '')
  const [amenitiesText, setAmenitiesText] = useState((initialCamp?.amenities || []).join(', '))
  const [available, setAvailable] = useState(initialCamp?.available ?? true)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(resolveImageUrl(initialCamp?.imageUrl))
  const [error, setError] = useState('')

  function handleImageChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  function validate() {
    if (!name.trim()) return 'Enter a camp name'
    if (!location.trim()) return 'Enter a location'
    if (!price || Number(price) <= 0) return 'Enter a valid price'
    if (!capacity || Number(capacity) <= 0) return 'Enter a valid capacity'
    return ''
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const validationError = validate()
    if (validationError) return setError(validationError)
    setError('')

    const formData = new FormData()
    formData.append('name', name.trim())
    formData.append('location', location.trim())
    formData.append('type', type)
    formData.append('price', price)
    formData.append('capacity', capacity)
    formData.append('amenities', amenitiesText)
    formData.append('available', available)
    if (imageFile) formData.append('image', imageFile)

    try {
      await onSubmit(formData)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form className="camp-form" onSubmit={handleSubmit}>
      <h3 className="camp-form__title">{isEditing ? `Edit ${initialCamp.name}` : 'Add a new camp'}</h3>

      <div className="camp-form__image-row">
        <div
          className="camp-form__preview"
          style={imagePreview ? { backgroundImage: `url(${imagePreview})` } : undefined}
        >
          {!imagePreview && <span>No image yet</span>}
        </div>
        <label className="camp-form__upload-btn">
          {isEditing ? 'Replace image' : 'Upload image'}
          <input type="file" accept="image/*" onChange={handleImageChange} hidden />
        </label>
      </div>

      <div className="camp-form__row">
        <label className="camp-form__field">
          <span>Camp name</span>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="camp-form__field">
          <span>Type</span>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="camp-form__field">
        <span>Location</span>
        <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} />
      </label>

      <div className="camp-form__row">
        <label className="camp-form__field">
          <span>Price per night ($)</span>
          <input type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
        <label className="camp-form__field">
          <span>Capacity (sleeps)</span>
          <input type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
        </label>
      </div>

      <label className="camp-form__field">
        <span>Amenities (comma-separated)</span>
        <input
          type="text"
          placeholder="Fire pit, Water nearby"
          value={amenitiesText}
          onChange={(e) => setAmenitiesText(e.target.value)}
        />
      </label>

      <label className="camp-form__checkbox">
        <input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} />
        <span>Available for booking</span>
      </label>

      {error && <em className="camp-form__error">{error}</em>}

      <div className="camp-form__actions">
        <button type="button" className="camp-form__cancel" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="camp-form__submit" disabled={submitting}>
          {submitting ? 'Saving…' : isEditing ? 'Save changes' : 'Create camp'}
        </button>
      </div>
    </form>
  )
}

export default CampForm