import 'dotenv/config'
import { connectDB } from './db.js'
import Camp from './models/camp.js'
import mongoose from 'mongoose'

const seedCamps = [
  {
    name: 'Cedar Hollow Tent Site',
    location: 'Blue Ridge Mountains, VA',
    type: 'Tent',
    price: 35,
    capacity: 4,
    amenities: ['Fire pit', 'Water nearby'],
    available: true,
  },
  {
    name: 'Whispering Pines Cabin',
    location: 'Lake Tahoe, CA',
    type: 'Cabin',
    price: 140,
    capacity: 6,
    amenities: ['Kitchen', 'Fireplace', 'Hot shower'],
    available: true,
  },
  {
    name: 'Riverside RV Pad #4',
    location: 'Moab, UT',
    type: 'RV',
    price: 60,
    capacity: 5,
    amenities: ['Full hookup', 'WiFi'],
    available: true,
  },
  {
    name: 'Golden Meadow Yurt',
    location: 'Sedona, AZ',
    type: 'Yurt',
    price: 95,
    capacity: 3,
    amenities: ['Heated', 'Deck view'],
    available: true,
  },
  {
    name: 'Pinecrest Backcountry Tent',
    location: 'Olympic National Park, WA',
    type: 'Tent',
    price: 25,
    capacity: 2,
    amenities: ['Bear box', 'Trailhead access'],
    available: true,
  },
  {
    name: 'Stargazer Cabin',
    location: 'Joshua Tree, CA',
    type: 'Cabin',
    price: 165,
    capacity: 4,
    amenities: ['AC', 'Kitchen', 'Firepit'],
    available: true,
  },
  {
    name: 'Aspen Grove RV Site',
    location: 'Aspen, CO',
    type: 'RV',
    price: 75,
    capacity: 6,
    amenities: ['Full hookup', 'Laundry'],
    available: true,
  },
  {
    name: 'Lakeside Yurt Retreat',
    location: 'Lake Placid, NY',
    type: 'Yurt',
    price: 110,
    capacity: 4,
    amenities: ['Wood stove', 'Lake access'],
    available: true,
  },
]

async function run() {
  await connectDB()

  const existingCount = await Camp.countDocuments()
  if (existingCount > 0) {
    console.log(`Camps collection already has ${existingCount} document(s) — skipping seed.`)
    console.log('Delete the collection in Compass first if you want to reseed from scratch.')
  } else {
    await Camp.insertMany(seedCamps)
    console.log(`Seeded ${seedCamps.length} camps into MongoDB.`)
  }

  await mongoose.disconnect()
}

run()