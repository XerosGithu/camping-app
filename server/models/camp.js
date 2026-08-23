import mongoose from 'mongoose'

const campSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: { type: String, required: true },
    type: { type: String, enum: ['Tent', 'Cabin', 'RV', 'Yurt'], required: true },
    price: { type: Number, required: true },
    capacity: { type: Number, required: true },
    amenities: { type: [String], default: [] },
    available: { type: Boolean, default: true },
    imageUrl: { type: String, default: null }, // e.g. '/uploads/167...-cedar.jpg'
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

const Camp = mongoose.model('Camp', campSchema)

export default Camp