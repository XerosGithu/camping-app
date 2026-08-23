import Booking from './models/Booking.js'

export const getAll = () => Booking.find().sort({ createdAt: -1 })

export const getByUser = (userId) => Booking.find({ userId: String(userId) }).sort({ createdAt: -1 })

export const getById = (id) => Booking.findById(id).catch(() => null) // catches malformed ids

export const create = (booking) => {
  const newBooking = new Booking({ status: 'pending', ...booking })
  return newBooking.save()
}

export const updateStatus = async (id, status) => {
  const booking = await getById(id)
  if (!booking) return null
  booking.status = status
  await booking.save()
  return booking
}