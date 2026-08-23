import User from './models/User.js'

export const findByEmail = (email) => User.findOne({ email: email.toLowerCase() })

export const findById = (id) => User.findById(id).catch(() => null) // catches malformed ids

export const createUser = async ({ firstName, lastName, email, password }) => {
  // role is intentionally omitted — schema defaults every new signup to 'user'
  const user = new User({ firstName, lastName, email, password })
  await user.save()
  return user
}

export const deleteUser = async (id) => {
  const result = await User.findByIdAndDelete(id)
  return Boolean(result)
}