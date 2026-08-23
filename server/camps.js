import Camp from './models/camp.js'

export const getAll = () => Camp.find().sort({ createdAt: 1 })

export const getById = (id) => Camp.findById(id).catch(() => null) // catches malformed ids

export const create = (data) => {
  const camp = new Camp(data)
  return camp.save()
}

export const update = async (id, data) => {
  const camp = await getById(id)
  if (!camp) return null
  Object.assign(camp, data)
  await camp.save()
  return camp
}