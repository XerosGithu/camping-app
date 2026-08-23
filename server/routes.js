import express from 'express'
import * as campsStore from './camps.js'
import { authenticate, requireAdmin } from './auth.js'
import upload from './upload.js'

const router = express.Router()

// GET /api/camps  -> list all camps, optional ?type=&maxPrice=&q=
router.get('/', async (req, res) => {
  const { type, maxPrice, q } = req.query
  let results = await campsStore.getAll()

  if (type && type !== 'All') {
    results = results.filter((c) => c.type.toLowerCase() === type.toLowerCase())
  }
  if (maxPrice) {
    results = results.filter((c) => c.price <= Number(maxPrice))
  }
  if (q) {
    const term = q.toLowerCase()
    results = results.filter(
      (c) => c.name.toLowerCase().includes(term) || c.location.toLowerCase().includes(term)
    )
  }

  res.json(results)
})

// GET /api/camps/:id -> single camp
router.get('/:id', async (req, res) => {
  const camp = await campsStore.getById(req.params.id)
  if (!camp) return res.status(404).json({ error: 'Camp not found' })
  res.json(camp)
})

// Turns the multipart "amenities" field (a comma-separated string from the
// admin form) into a clean array. Also accepts an already-array value (JSON body).
function parseAmenities(raw) {
  if (Array.isArray(raw)) return raw.map((a) => a.trim()).filter(Boolean)
  if (typeof raw === 'string') return raw.split(',').map((a) => a.trim()).filter(Boolean)
  return []
}

// POST /api/camps -> admin only, create a new camp (optionally with an image)
router.post('/', authenticate, requireAdmin, upload.single('image'), async (req, res) => {
  const { name, location, type, price, capacity, amenities, available } = req.body

  if (!name || !location || !type || price == null || !capacity) {
    return res.status(400).json({ error: 'name, location, type, price and capacity are required' })
  }

  try {
    const camp = await campsStore.create({
      name,
      location,
      type,
      price: Number(price),
      capacity: Number(capacity),
      amenities: parseAmenities(amenities),
      available: available === undefined ? true : available === 'true' || available === true,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
    })
    res.status(201).json(camp)
  } catch (err) {
    console.error('Create camp error:', err)
    res.status(500).json({ error: 'Could not create camp' })
  }
})

// PUT /api/camps/:id -> admin only, edit a camp's details and/or replace its image
router.put('/:id', authenticate, requireAdmin, upload.single('image'), async (req, res) => {
  const { name, location, type, price, capacity, amenities, available } = req.body

  const updates = {}
  if (name !== undefined) updates.name = name
  if (location !== undefined) updates.location = location
  if (type !== undefined) updates.type = type
  if (price !== undefined) updates.price = Number(price)
  if (capacity !== undefined) updates.capacity = Number(capacity)
  if (amenities !== undefined) updates.amenities = parseAmenities(amenities)
  if (available !== undefined) updates.available = available === 'true' || available === true
  if (req.file) updates.imageUrl = `/uploads/${req.file.filename}`

  try {
    const camp = await campsStore.update(req.params.id, updates)
    if (!camp) return res.status(404).json({ error: 'Camp not found' })
    res.json(camp)
  } catch (err) {
    console.error('Update camp error:', err)
    res.status(500).json({ error: 'Could not update camp' })
  }
})

export default router