let bookings = []
let nextId = 1

export const getAll = () => bookings

export const getByUser = (userId) => bookings.filter((b) => b.userId === Number(userId))

export const getById = (id) => bookings.find((b) => b.id === Number(id))

export const create = (booking) => {
  const newBooking = {
    id: nextId++,
    status: 'pending', // 'pending' | 'approved' | 'cancelled'
    createdAt: new Date().toISOString(),
    ...booking,
  }
  bookings.push(newBooking)
  return newBooking
}

export const updateStatus = (id, status) => {
  const booking = getById(id)
  if (booking) booking.status = status
  return booking
}