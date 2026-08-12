import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import './AuthForm.css'

function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setSubmitting(true)
    try {
      await register(form.firstName, form.lastName, form.email, form.password)
      navigate('/search')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <span className="auth-card__eyebrow">Pinecone Camps</span>
        <h1 className="auth-card__title">Create an account</h1>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="auth-error">{error}</div>}

          <div className="auth-field-row">
            <label className="auth-field">
              <span>First name</span>
              <input type="text" value={form.firstName} onChange={(e) => update('firstName', e.target.value)} required />
            </label>
            <label className="auth-field">
              <span>Last name</span>
              <input type="text" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} required />
            </label>
          </div>

          <label className="auth-field">
            <span>Email address</span>
            <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input type="password" value={form.password} onChange={(e) => update('password', e.target.value)} required minLength={6} />
          </label>

          <label className="auth-field">
            <span>Confirm password</span>
            <input type="password" value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} required minLength={6} />
          </label>

          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Register'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  )
}

export default Register
