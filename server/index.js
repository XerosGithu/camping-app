import express from 'express'
import cors from 'cors'
import campsRouter from './routes.js'
import authRouter from './authRoutes.js'
import bookingRouter from './bookingRoutes.js'

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

app.use('/api/camps', campsRouter)
app.use('/api/auth', authRouter)
app.use('/api/bookings', bookingRouter)

app.get('/', (req, res) => {
  res.send('Pinecone Camps API is running')
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})