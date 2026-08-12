let camps = [
  {
    id: 1,
    name: 'Cedar Hollow Tent Site',
    location: 'Blue Ridge Mountains, VA',
    type: 'Tent',
    price: 35,
    capacity: 4,
    amenities: ['Fire pit', 'Water nearby'],
    available: true,
  },
  {
    id: 2,
    name: 'Whispering Pines Cabin',
    location: 'Lake Tahoe, CA',
    type: 'Cabin',
    price: 140,
    capacity: 6,
    amenities: ['Kitchen', 'Fireplace', 'Hot shower'],
    available: true,
  },
  {
    id: 3,
    name: 'Riverside RV Pad #4',
    location: 'Moab, UT',
    type: 'RV',
    price: 60,
    capacity: 5,
    amenities: ['Full hookup', 'WiFi'],
    available: true,
  },
  {
    id: 4,
    name: 'Golden Meadow Yurt',
    location: 'Sedona, AZ',
    type: 'Yurt',
    price: 95,
    capacity: 3,
    amenities: ['Heated', 'Deck view'],
    available: true,
  },
  {
    id: 5,
    name: 'Pinecrest Backcountry Tent',
    location: 'Olympic National Park, WA',
    type: 'Tent',
    price: 25,
    capacity: 2,
    amenities: ['Bear box', 'Trailhead access'],
    available: true,
  },
  {
    id: 6,
    name: 'Stargazer Cabin',
    location: 'Joshua Tree, CA',
    type: 'Cabin',
    price: 165,
    capacity: 4,
    amenities: ['AC', 'Kitchen', 'Firepit'],
    available: true,
  },
  {
    id: 7,
    name: 'Aspen Grove RV Site',
    location: 'Aspen, CO',
    type: 'RV',
    price: 75,
    capacity: 6,
    amenities: ['Full hookup', 'Laundry'],
    available: true,
  },
  {
    id: 8,
    name: 'Lakeside Yurt Retreat',
    location: 'Lake Placid, NY',
    type: 'Yurt',
    price: 110,
    capacity: 4,
    amenities: ['Wood stove', 'Lake access'],
    available: true,
  },
]

let nextId = camps.length + 1

export const getAll = () => camps
export const getById = (id) => camps.find((c) => c.id === Number(id))
export const add = (camp) => {
  const newCamp = { id: nextId++, available: true, ...camp }
  camps.push(newCamp)
  return newCamp
}
export const markRented = (id) => {
  const camp = camps.find((c) => c.id === Number(id))
  if (camp) camp.available = false
  return camp
}