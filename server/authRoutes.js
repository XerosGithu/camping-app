import express from 'express'
import bcrypt from 'bcryptjs'
import * as usersStore from './users.js'
import * as bookingsStore from './bookings.js'
import { authenticate, signToken } from './auth.js'

const router = express.Router()

router.post('/register', (req, res) => {
  const { firstName, lastName, email, password } = req.body

  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ error: 'firstName, lastName, email and password are required' })
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' })
  }
  if (usersStore.findByEmail(email)) {
    return res.status(409).json({ error: 'An account with this email already exists' })
  }

  const user = usersStore.createUser({ firstName, lastName, email, password })
  const token = signToken(user)
  res.status(201).json({ token, user: usersStore.toPublicUser(user) })
})

router.post('/login', (req, res) => {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' })
  }

  const user = usersStore.findByEmail(email)
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }

  const token = signToken(user)
  res.json({ token, user: usersStore.toPublicUser(user) })
})

router.get('/me', authenticate, (req, res) => {
  const user = usersStore.findById(req.user.id)
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.json({ user: usersStore.toPublicUser(user) })
})

// DELETE /api/auth/me -> permanently delete the logged-in user's account.
// Requires the current password as confirmation.
router.delete('/me', authenticate, (req, res) => {
  const { password } = req.body
  if (!password) {
    return res.status(400).json({ error: 'Password is required to delete your account' })
  }

  const user = usersStore.findById(req.user.id)
  if (!user) return res.status(404).json({ error: 'User not found' })

  if (!bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Incorrect password' })
  }

  // Cancel any of this user's bookings that are still active so they don't
  // linger as pending/approved requests tied to a deleted account.
  bookingsStore
    .getByUser(user.id)
    .filter((b) => b.status !== 'cancelled')
    .forEach((b) => bookingsStore.updateStatus(b.id, 'cancelled'))

  usersStore.deleteUser(user.id)
  res.json({ message: 'Account deleted' })
})

export default router