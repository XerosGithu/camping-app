import express from 'express'
import * as usersStore from './users.js'
import * as bookingsStore from './bookings.js'
import { authenticate, signToken } from './auth.js'

const router = express.Router()

router.post('/register', async (req, res) => {
  const { firstName, lastName, email, password } = req.body

  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ error: 'firstName, lastName, email and password are required' })
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' })
  }

  try {
    if (await usersStore.findByEmail(email)) {
      return res.status(409).json({ error: 'An account with this email already exists' })
    }

    const user = await usersStore.createUser({ firstName, lastName, email, password })
    const token = signToken(user.toPublicUser())
    res.status(201).json({ token, user: user.toPublicUser() })
  } catch (err) {
    console.error('Register error:', err)
    res.status(500).json({ error: 'Could not create account' })
  }
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' })
  }

  const user = await usersStore.findByEmail(email)
  if (!user || !user.comparePassword(password)) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }

  const token = signToken(user.toPublicUser())
  res.json({ token, user: user.toPublicUser() })
})

router.get('/me', authenticate, async (req, res) => {
  const user = await usersStore.findById(req.user.id)
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.json({ user: user.toPublicUser() })
})

// DELETE /api/auth/me -> permanently delete the logged-in user's account.
// Requires the current password as confirmation.
router.delete('/me', authenticate, async (req, res) => {
  const { password } = req.body
  if (!password) {
    return res.status(400).json({ error: 'Password is required to delete your account' })
  }

  const user = await usersStore.findById(req.user.id)
  if (!user) return res.status(404).json({ error: 'User not found' })

  if (!user.comparePassword(password)) {
    return res.status(401).json({ error: 'Incorrect password' })
  }

  // Cancel any of this user's bookings that are still active so they don't
  // linger as pending/approved requests tied to a deleted account.
  const activeBookings = (await bookingsStore.getByUser(user.id.toString()))
    .filter((b) => b.status !== 'cancelled')
  await Promise.all(activeBookings.map((b) => bookingsStore.updateStatus(b.id, 'cancelled')))

  await usersStore.deleteUser(user.id)
  res.json({ message: 'Account deleted' })
})

export default router