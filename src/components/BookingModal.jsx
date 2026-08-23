import { useState } from 'react'
import './BookingModal.css'

const EMPTY_FORM = {
  nights: '',
  arrivalDate: '',
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
}

const EMPTY_GEAR = {
  backpackSize: '',
  backpackQty: 1,
  campColor: '',
  addRoaster: false,
}

const BACKPACK_SIZES = ['Small (30L)', 'Medium (50L)', 'Large (70L)']
const CAMP_COLORS = [
  { name: 'Forest Green', hex: '#3d5c42' },
  { name: 'Sunset Orange', hex: '#c9702f' },
  { name: 'Slate Grey', hex: '#5a6169' },
  { name: 'Sand', hex: '#d9c497' },
]
const ROASTER_PRICE = 4.99

function BookingModal({ camp, onClose, onConfirm, submitting }) {
  const [gear, setGear] = useState(EMPTY_GEAR)
  const [gearError, setGearError] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [step, setStep] = useState('gear') // 'gear' | 'form' | 'confirmation'

  function updateGear(field, value) {
    setGear((prev) => ({ ...prev, [field]: value }))
    setGearError('')
  }

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  function handleGearNext() {
    if (!gear.backpackSize) return setGearError('Pick a backpack size')
    if (!gear.campColor) return setGearError('Pick a camp color')
    setStep('form')
  }

  function validate() {
    const nextErrors = {}
    if (!form.nights || Number(form.nights) < 1) nextErrors.nights = 'Enter number of nights'
    if (!form.arrivalDate) nextErrors.arrivalDate = 'Select an arrival date'
    if (!form.firstName.trim()) nextErrors.firstName = 'Enter first name'
    if (!form.lastName.trim()) nextErrors.lastName = 'Enter last name'
    if (!form.phone.trim()) nextErrors.phone = 'Enter phone number'
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Enter a valid email'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    const success = await onConfirm({ ...gear, ...form })
    if (success) setStep('confirmation')
  }

  const nightsTotal = form.nights ? camp.price * Number(form.nights) : null
  const grandTotal = nightsTotal != null ? nightsTotal + (gear.addRoaster ? ROASTER_PRICE : 0) : null

  return (
    <div className="booking-overlay" onClick={onClose}>
      <div className="booking-modal" onClick={(e) => e.stopPropagation()}>
        <button className="booking-modal__close" onClick={onClose} aria-label="Close">
          &times;
        </button>

        {step === 'gear' && (
          <>
            <h2 className="booking-modal__title">Gear up for {camp.name}</h2>
            <p className="booking-modal__subtitle">Pick your gear before we lock in the dates</p>

            <div className="gear-section">
              <span className="gear-section__label">Backpack size</span>
              <div className="gear-chip-row">
                {BACKPACK_SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`gear-chip ${gear.backpackSize === size ? 'gear-chip--active' : ''}`}
                    onClick={() => updateGear('backpackSize', size)}
                  >
                    {size}
                  </button>
                ))}
              </div>

              <div className="gear-qty">
                <span className="gear-qty__label">Quantity (up to {camp.capacity}, camp sleeps {camp.capacity})</span>
                <div className="gear-qty__stepper">
                  <button
                    type="button"
                    onClick={() => updateGear('backpackQty', Math.max(1, gear.backpackQty - 1))}
                    disabled={gear.backpackQty <= 1}
                  >
                    −
                  </button>
                  <span>{gear.backpackQty}</span>
                  <button
                    type="button"
                    onClick={() => updateGear('backpackQty', Math.min(camp.capacity, gear.backpackQty + 1))}
                    disabled={gear.backpackQty >= camp.capacity}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="gear-section">
              <span className="gear-section__label">Camp color</span>
              <div className="gear-color-row">
                {CAMP_COLORS.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    className={`gear-color ${gear.campColor === color.name ? 'gear-color--active' : ''}`}
                    style={{ '--swatch': color.hex }}
                    onClick={() => updateGear('campColor', color.name)}
                    title={color.name}
                  >
                    <span className="gear-color__swatch" />
                    <span className="gear-color__label">{color.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <label className="gear-addon">
              <input
                type="checkbox"
                checked={gear.addRoaster}
                onChange={(e) => updateGear('addRoaster', e.target.checked)}
              />
              <span className="gear-addon__text">
                <span className="gear-addon__title">Add a charcoal roaster</span>
                <span className="gear-addon__sub">Perfect for campfire cooking</span>
              </span>
              <span className="gear-addon__price">+${ROASTER_PRICE.toFixed(2)}</span>
            </label>

            {gearError && <em className="booking-field__error">{gearError}</em>}

            <button type="button" className="booking-form__submit" onClick={handleGearNext}>
              Next
            </button>
          </>
        )}

        {step === 'form' && (
          <>
            <h2 className="booking-modal__title">Book {camp.name}</h2>
            <p className="booking-modal__subtitle">{camp.location} · ${camp.price}/night</p>

            <form className="booking-form" onSubmit={handleSubmit} noValidate>
              <label className="booking-field">
                <span>Number of nights</span>
                <input
                  type="number"
                  min="1"
                  value={form.nights}
                  onChange={(e) => updateField('nights', e.target.value)}
                />
                {errors.nights && <em className="booking-field__error">{errors.nights}</em>}
              </label>

              <label className="booking-field">
                <span>Arrival date</span>
                <input
                  type="date"
                  value={form.arrivalDate}
                  onChange={(e) => updateField('arrivalDate', e.target.value)}
                />
                {errors.arrivalDate && <em className="booking-field__error">{errors.arrivalDate}</em>}
              </label>

              <div className="booking-field-row">
                <label className="booking-field">
                  <span>First name</span>
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={(e) => updateField('firstName', e.target.value)}
                  />
                  {errors.firstName && <em className="booking-field__error">{errors.firstName}</em>}
                </label>

                <label className="booking-field">
                  <span>Last name</span>
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={(e) => updateField('lastName', e.target.value)}
                  />
                  {errors.lastName && <em className="booking-field__error">{errors.lastName}</em>}
                </label>
              </div>

              <label className="booking-field">
                <span>Phone number</span>
                <input
                  type="tel"
                  placeholder="(555) 123-4567"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                />
                {errors.phone && <em className="booking-field__error">{errors.phone}</em>}
              </label>

              <label className="booking-field">
                <span>Email address</span>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                />
                {errors.email && <em className="booking-field__error">{errors.email}</em>}
              </label>

              {grandTotal != null && (
                <div className="booking-total">
                  <span>Estimated total</span>
                  <strong>${grandTotal.toFixed(2)}</strong>
                </div>
              )}

              <div className="booking-form__actions">
                <button type="button" className="booking-form__back" onClick={() => setStep('gear')}>
                  Back
                </button>
                <button type="submit" className="booking-form__submit" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit'}
                </button>
              </div>
            </form>
          </>
        )}

        {step === 'confirmation' && (
          <div className="booking-confirmation">
            <div className="booking-confirmation__badge">✓</div>
            <h2 className="booking-modal__title">Your booking request has been sent successfully</h2>
            <p className="booking-confirmation__note">
              Note: Your rental includes our insurance coverage, giving you access to 24/7 assistance
              in case of severe weather or safety hazards.
            </p>
            <button className="booking-confirmation__ok" onClick={onClose}>
              OK
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default BookingModal
