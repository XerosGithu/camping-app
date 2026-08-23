import express from 'express'
import * as bookingsStore from './bookings.js'
import * as campsStore from './camps.js'
import { authenticate, requireAdmin } from './auth.js'

const router = express.Router()
const ROASTER_PRICE = 4.99

// POST /api/bookings -> logged-in user submits a rent request for a camp
router.post('/', authenticate, async (req, res) => {
  const {
    campId, nights, arrivalDate, firstName, lastName, phone, email,
    backpackSize, backpackQty, campColor, addRoaster,
  } = req.body

  if (!campId || !nights || !arrivalDate || !firstName || !lastName || !phone || !email) {
    return res.status(400).json({ error: 'campId, nights, arrivalDate, firstName, lastName, phone and email are required' })
  }
  if (!backpackSize || !campColor) {
    return res.status(400).json({ error: 'backpackSize and campColor are required' })
  }

  const camp = await campsStore.getById(campId)
  if (!camp) return res.status(404).json({ error: 'Camp not found' })
  if (!camp.available) return res.status(400).json({ error: 'This camp is not currently available' })

  const qty = Number(backpackQty) || 1
  if (qty < 1 || qty > camp.capacity) {
    return res.status(400).json({ error: `backpackQty must be between 1 and ${camp.capacity} (this camp's capacity)` })
  }

  try {
    const roasterAdded = Boolean(addRoaster)
    const totalPrice = camp.price * Number(nights) + (roasterAdded ? ROASTER_PRICE : 0)

    const booking = await bookingsStore.create({
      campId: String(campId),
      campName: camp.name,
      userId: req.user.id,
      nights: Number(nights),
      arrivalDate,
      firstName,
      lastName,
      phone,
      email,
      backpackSize,
      backpackQty: qty,
      campColor,
      addRoaster: roasterAdded,
      totalPrice,
    })

    res.status(201).json(booking)
  } catch (err) {
    console.error('Create booking error:', err)
    res.status(500).json({ error: 'Could not create booking' })
  }
})

// GET /api/bookings/mine -> the logged-in user's own bookings
router.get('/mine', authenticate, async (req, res) => {
  const bookings = await bookingsStore.getByUser(req.user.id)
  res.json(bookings)
})

// GET /api/bookings -> admin only, every booking
router.get('/', authenticate, requireAdmin, async (req, res) => {
  const bookings = await bookingsStore.getAll()
  res.json(bookings)
})

// PATCH /api/bookings/:id/approve -> admin only
router.patch('/:id/approve', authenticate, requireAdmin, async (req, res) => {
  const booking = await bookingsStore.getById(req.params.id)
  if (!booking) return res.status(404).json({ error: 'Booking not found' })

  const updated = await bookingsStore.updateStatus(req.params.id, 'approved')
  res.json(updated)
})

// PATCH /api/bookings/:id/cancel -> the owner of the booking, or an admin
router.patch('/:id/cancel', authenticate, async (req, res) => {
  const booking = await bookingsStore.getById(req.params.id)
  if (!booking) return res.status(404).json({ error: 'Booking not found' })

  const isOwner = String(booking.userId) === String(req.user.id)
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'You can only cancel your own bookings' })
  }

  const updated = await bookingsStore.updateStatus(req.params.id, 'cancelled')
  res.json(updated)
})

export default router