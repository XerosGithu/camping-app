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

function BookingModal({ camp, onClose, onConfirm, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [step, setStep] = useState('form') // 'form' | 'confirmation'

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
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

    const success = await onConfirm(form)
    if (success) setStep('confirmation')
  }

  return (
    <div className="booking-overlay" onClick={onClose}>
      <div className="booking-modal" onClick={(e) => e.stopPropagation()}>
        <button className="booking-modal__close" onClick={onClose} aria-label="Close">
          &times;
        </button>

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

              <button type="submit" className="booking-form__submit" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit'}
              </button>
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
