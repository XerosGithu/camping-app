import express from 'express'
import * as bookingsStore from './bookings.js'
import * as campsStore from './camps.js'
import { authenticate, requireAdmin } from './auth.js'

const router = express.Router()

// POST /api/bookings -> logged-in user submits a rent request for a camp
router.post('/', authenticate, (req, res) => {
  const { campId, nights, arrivalDate, firstName, lastName, phone, email } = req.body

  if (!campId || !nights || !arrivalDate || !firstName || !lastName || !phone || !email) {
    return res.status(400).json({ error: 'campId, nights, arrivalDate, firstName, lastName, phone and email are required' })
  }

  const camp = campsStore.getById(campId)
  if (!camp) return res.status(404).json({ error: 'Camp not found' })

  const booking = bookingsStore.create({
    campId: Number(campId),
    campName: camp.name,
    userId: req.user.id,
    nights: Number(nights),
    arrivalDate,
    firstName,
    lastName,
    phone,
    email,
  })

  res.status(201).json(booking)
})

// GET /api/bookings/mine -> the logged-in user's own bookings
router.get('/mine', authenticate, (req, res) => {
  res.json(bookingsStore.getByUser(req.user.id))
})

// GET /api/bookings -> admin only, every booking
router.get('/', authenticate, requireAdmin, (req, res) => {
  res.json(bookingsStore.getAll())
})

// PATCH /api/bookings/:id/approve -> admin only
router.patch('/:id/approve', authenticate, requireAdmin, (req, res) => {
  const booking = bookingsStore.getById(req.params.id)
  if (!booking) return res.status(404).json({ error: 'Booking not found' })

  const updated = bookingsStore.updateStatus(req.params.id, 'approved')
  res.json(updated)
})

// PATCH /api/bookings/:id/cancel -> the owner of the booking, or an admin
router.patch('/:id/cancel', authenticate, (req, res) => {
  const booking = bookingsStore.getById(req.params.id)
  if (!booking) return res.status(404).json({ error: 'Booking not found' })

  const isOwner = booking.userId === req.user.id
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'You can only cancel your own bookings' })
  }

  const updated = bookingsStore.updateStatus(req.params.id, 'cancelled')
  res.json(updated)
})

export default router