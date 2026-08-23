import mongoose from 'mongoose'

const bookingSchema = new mongoose.Schema(
  {
    campId: { type: String, required: true },
    campName: { type: String, required: true },
    userId: { type: String, required: true }, // references User._id as a string

    nights: { type: Number, required: true },
    arrivalDate: { type: String, required: true },

    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },

    backpackSize: { type: String, required: true },
    backpackQty: { type: Number, required: true, default: 1 },
    campColor: { type: String, required: true },
    addRoaster: { type: Boolean, default: false },
    totalPrice: { type: Number, required: true },

    status: { type: String, enum: ['pending', 'approved', 'cancelled'], default: 'pending' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString()
        delete ret._id
        delete ret.__v
        return ret
      },
    },
  }
)

const Booking = mongoose.model('Booking', bookingSchema)

export default Booking