import express from 'express'
import * as campsStore from './camps.js'

const router = express.Router()

// GET /api/camps  -> list all camps, optional ?type=&maxPrice=&q=
router.get('/', (req, res) => {
  const { type, maxPrice, q } = req.query
  let results = campsStore.getAll()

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
router.get('/:id', (req, res) => {
  const camp = campsStore.getById(req.params.id)
  if (!camp) return res.status(404).json({ error: 'Camp not found' })
  res.json(camp)
})

// POST /api/camps -> add a new camp for rent
router.post('/', (req, res) => {
  const { name, location, type, price, capacity, amenities } = req.body

  if (!name || !location || !type || price == null || !capacity) {
    return res.status(400).json({ error: 'name, location, type, price and capacity are required' })
  }

  const newCamp = campsStore.add({
    name,
    location,
    type,
    price: Number(price),
    capacity: Number(capacity),
    amenities: amenities || [],
  })

  res.status(201).json(newCamp)
})

export default router