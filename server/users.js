import bcrypt from 'bcryptjs'

let users = [
  // Seeded admin account — change this password before deploying anywhere real.
  {
    id: 1,
    firstName: 'Xeros',
    lastName: 'admin',
    email: 'faresawidah25@gmail.com',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin',
  },
]

let nextId = users.length + 1

export const findByEmail = (email) => users.find((u) => u.email.toLowerCase() === email.toLowerCase())

export const findById = (id) => users.find((u) => u.id === Number(id))

export const createUser = ({ firstName, lastName, email, password }) => {
  const user = {
    id: nextId++,
    firstName,
    lastName,
    email,
    password: bcrypt.hashSync(password, 10),
    role: 'user', // public registration can only ever create regular users
  }
  users.push(user)
  return user
}

// Strips the password hash before sending a user back to the client.
export const toPublicUser = (user) => ({
  id: user.id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  role: user.role,
})

export const deleteUser = (id) => {
  const index = users.findIndex((u) => u.id === Number(id))
  if (index === -1) return false
  users.splice(index, 1)
  return true
}