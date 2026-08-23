import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
})

// Automatically hash the password whenever it's set or changed.
userSchema.pre('save', function () {
  if (!this.isModified('password')) return next()
  this.password = bcrypt.hashSync(this.password, 10)

})

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compareSync(candidate, this.password)
}

// Strips the password hash before sending a user back to the client.
userSchema.methods.toPublicUser = function () {
  return {
    id: this._id.toString(),
    firstName: this.firstName,
    lastName: this.lastName,
    email: this.email,
    role: this.role,
  }
}

const User = mongoose.model('User', userSchema)

export default User