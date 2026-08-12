import { useState } from 'react'
import './DeleteAccountModal.css'

function DeleteAccountModal({ onClose, onConfirm }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!password) {
      setError('Enter your password to confirm')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await onConfirm(password)
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="delete-overlay" onClick={onClose}>
      <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
        <button className="delete-modal__close" onClick={onClose} aria-label="Close">
          &times;
        </button>

        <h2 className="delete-modal__title">Delete your account?</h2>
        <p className="delete-modal__warning">
          This permanently removes your account and cancels any active booking requests.
          This can't be undone.
        </p>

        <form className="delete-modal__form" onSubmit={handleSubmit}>
          <label className="delete-field">
            <span>Enter your password to confirm</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
          </label>

          {error && <em className="delete-field__error">{error}</em>}

          <div className="delete-modal__actions">
            <button type="button" className="delete-modal__cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="delete-modal__confirm" disabled={submitting}>
              {submitting ? 'Deleting…' : 'Delete account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default DeleteAccountModal