
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const app = express()

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}))
app.use(express.json())

// -------------------- DATABASE MODELS --------------------

const tourSchema = new mongoose.Schema({
  title: { type: String, required: true },
  destination: { type: String, required: true },
  state: String,
  category: String,
  days: Number,
  price: Number,
  rating: Number,
  image: String,
  description: String,
  highlights: [String],
  bestFor: [String]
}, { timestamps: true })

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  }
}, { timestamps: true })

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tour: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tour',
    required: true
  },
  startDate: { type: Date, required: true },
  travellers: { type: Number, min: 1, max: 12, default: 1 },
  total: { type: Number, required: true },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Cancelled'],
    default: 'Pending'
  }
}, { timestamps: true })

const Tour = mongoose.model('Tour', tourSchema)
const User = mongoose.model('User', userSchema)
const Booking = mongoose.model('Booking', bookingSchema)

// -------------------- AUTHENTICATION --------------------

const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is missing from your .env file')
}

const sign = user => jwt.sign(
  { id: user._id },
  JWT_SECRET,
  { expiresIn: '7d' }
)

const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')

    if (!token) {
      return res.status(401).json({ message: 'Please log in first' })
    }

    const payload = jwt.verify(token, JWT_SECRET)

    req.user = await User.findById(payload.id).select('-password')

    if (!req.user) {
      return res.status(401).json({ message: 'Account not found' })
    }

    next()
  } catch {
    return res.status(401).json({
      message: 'Invalid or expired session'
    })
  }
}

const adminAuth = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      message: 'Administrator access required'
    })
  }

  next()
}

const adminOnly = [auth, adminAuth]

const escapeRegex = value =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// -------------------- GENERAL ROUTES --------------------
app.get('/', (_req, res) => {
  res.send('Wander India API is running successfully!')
})
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Wander India API' })
})

app.get('/api/tours', async (req, res, next) => {
  try {
    const { q, category, maxPrice } = req.query
    const filter = {}

    if (category && category !== 'All') {
      filter.category = category
    }

    if (maxPrice && Number.isFinite(Number(maxPrice))) {
      filter.price = { $lte: Number(maxPrice) }
    }

    if (q) {
      const search = new RegExp(escapeRegex(q), 'i')
      filter.$or = [
        { title: search },
        { destination: search },
        { state: search }
      ]
    }

    res.json(await Tour.find(filter).sort({ rating: -1 }))
  } catch (error) {
    next(error)
  }
})

app.get('/api/tours/:id', async (req, res, next) => {
  try {
    const tour = await Tour.findById(req.params.id)

    if (!tour) {
      return res.status(404).json({ message: 'Tour not found' })
    }

    res.json(tour)
  } catch (error) {
    next(error)
  }
})

// -------------------- USER AUTH ROUTES --------------------

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body

    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      password.length < 8
    ) {
      return res.status(400).json({
        message: 'Name, email and password (8+ characters) are required'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({
        message: 'An account with this email already exists'
      })
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12)
    })

    res.status(201).json({
      token: sign(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    next(error)
  }
})

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = req.body.password || ''

    const user = await User.findOne({ email })

    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({
        message: 'Email or password is incorrect'
      })
    }

    res.json({
      token: sign(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    next(error)
  }
})

app.get('/api/auth/me', auth, (req, res) => {
  res.json({
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role
  })
})

// -------------------- CUSTOMER BOOKING ROUTES --------------------

app.post('/api/bookings', auth, async (req, res, next) => {
  try {
    const { tourId, startDate, travellers } = req.body
    const count = Number(travellers)
    const date = new Date(startDate)

    if (
      !mongoose.isValidObjectId(tourId) ||
      !startDate ||
      Number.isNaN(date.getTime()) ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > 12 ||
      date < new Date(new Date().toDateString())
    ) {
      return res.status(400).json({
        message: 'Choose a valid tour, future date and 1–12 travellers'
      })
    }

    const tour = await Tour.findById(tourId)

    if (!tour) {
      return res.status(404).json({ message: 'Tour not found' })
    }

    const booking = await Booking.create({
      user: req.user._id,
      tour: tour._id,
      startDate: date,
      travellers: count,
      total: tour.price * count
    })

    res.status(201).json(await booking.populate('tour'))
  } catch (error) {
    next(error)
  }
})

app.get('/api/bookings/my', auth, async (req, res, next) => {
  try {
    const bookings = await Booking.find({
      user: req.user._id
    })
      .populate('tour')
      .sort({ createdAt: -1 })

    res.json(bookings)
  } catch (error) {
    next(error)
  }
})

app.patch('/api/bookings/:id/cancel', auth, async (req, res, next) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id
    })

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' })
    }

    if (booking.status === 'Confirmed') {
      return res.status(400).json({
        message: 'Contact support to cancel a confirmed booking'
      })
    }

    booking.status = 'Cancelled'
    await booking.save()

    res.json(booking)
  } catch (error) {
    next(error)
  }
})

// -------------------- RECOMMENDATIONS --------------------

app.post('/api/recommendations', async (req, res, next) => {
  try {
    const {
      budget = 20000,
      interests = [],
      destination = ''
    } = req.body

    const filter = {
      price: { $lte: Number(budget) }
    }

    if (destination.trim()) {
      const search = new RegExp(escapeRegex(destination), 'i')
      filter.$or = [
        { destination: search },
        { state: search }
      ]
    }

    const candidates = await Tour.find(filter)

    const ranked = candidates.map(tour => ({
      ...tour.toObject(),
      matchScore:
        tour.bestFor.filter(x => interests.includes(x)).length * 2 +
        (interests.includes(tour.category) ? 3 : 0)
    })).sort((a, b) => b.matchScore - a.matchScore)

    res.json(ranked.slice(0, 5))
  } catch (error) {
    next(error)
  }
})

// -------------------- ADMIN: DASHBOARD OVERVIEW --------------------

app.get('/api/admin/overview', ...adminOnly, async (_req, res, next) => {
  try {
    const [
      totalUsers,
      totalTours,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      cancelledBookings,
      revenue
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Tour.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'Pending' }),
      Booking.countDocuments({ status: 'Confirmed' }),
      Booking.countDocuments({ status: 'Cancelled' }),
      Booking.aggregate([
        { $match: { status: 'Confirmed' } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
    ])

    res.json({
      totalUsers,
      totalTours,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      cancelledBookings,
      revenue: revenue[0]?.total || 0
    })
  } catch (error) {
    next(error)
  }
})

// -------------------- ADMIN: CUSTOMER MANAGEMENT --------------------

app.get('/api/admin/users', ...adminOnly, async (_req, res, next) => {
  try {
    const users = await User.find({ role: 'user' })
      .select('-password')
      .sort({ createdAt: -1 })

    res.json(users)
  } catch (error) {
    next(error)
  }
})

// -------------------- ADMIN: BOOKING MANAGEMENT --------------------

app.get('/api/admin/bookings', ...adminOnly, async (_req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('tour')
      .sort({ createdAt: -1 })

    res.json(bookings)
  } catch (error) {
    next(error)
  }
})

app.patch('/api/admin/bookings/:id/status', ...adminOnly, async (req, res, next) => {
  try {
    const { status } = req.body

    if (!['Pending', 'Confirmed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid booking status' })
    }

    const booking = await Booking.findById(req.params.id)

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' })
    }

    booking.status = status
    await booking.save()

    await booking.populate(['user', 'tour'])

    res.json(booking)
  } catch (error) {
    next(error)
  }
})

// -------------------- ADMIN: TOUR MANAGEMENT --------------------

app.post('/api/admin/tours', ...adminOnly, async (req, res, next) => {
  try {
    const {
      title,
      destination,
      state,
      category,
      days,
      price,
      rating,
      image,
      description,
      highlights,
      bestFor
    } = req.body

    if (
      !title?.trim() ||
      !destination?.trim() ||
      !Number.isInteger(Number(days)) ||
      Number(days) < 1 ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      return res.status(400).json({
        message: 'Enter a title, destination, valid duration and price'
      })
    }

    const tour = await Tour.create({
      title: title.trim(),
      destination: destination.trim(),
      state,
      category,
      days: Number(days),
      price: Number(price),
      rating: Number(rating) || 0,
      image,
      description,
      highlights: Array.isArray(highlights) ? highlights : [],
      bestFor: Array.isArray(bestFor) ? bestFor : []
    })

    res.status(201).json(tour)
  } catch (error) {
    next(error)
  }
})

app.patch('/api/admin/tours/:id', ...adminOnly, async (req, res, next) => {
  try {
    const updates = { ...req.body }

    delete updates._id
    delete updates.__v
    delete updates.createdAt
    delete updates.updatedAt

    if (updates.days !== undefined) updates.days = Number(updates.days)
    if (updates.price !== undefined) updates.price = Number(updates.price)
    if (updates.rating !== undefined) updates.rating = Number(updates.rating)

    if (
      (updates.days !== undefined &&
        (!Number.isInteger(updates.days) || updates.days < 1)) ||
      (updates.price !== undefined &&
        (!Number.isFinite(updates.price) || updates.price < 0))
    ) {
      return res.status(400).json({ message: 'Invalid tour duration or price' })
    }

    const tour = await Tour.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )

    if (!tour) {
      return res.status(404).json({ message: 'Tour not found' })
    }

    res.json(tour)
  } catch (error) {
    next(error)
  }
})

app.delete('/api/admin/tours/:id', ...adminOnly, async (req, res, next) => {
  try {
    const tour = await Tour.findById(req.params.id)

    if (!tour) {
      return res.status(404).json({ message: 'Tour not found' })
    }

    const hasBookings = await Booking.exists({ tour: tour._id })

    if (hasBookings) {
      return res.status(409).json({
        message: 'This tour has booking history and cannot be deleted. You can edit it instead.'
      })
    }

    await tour.deleteOne()

    res.json({ message: 'Tour deleted successfully' })
  } catch (error) {
    next(error)
  }
})

// -------------------- ERROR HANDLING --------------------

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({
    message: 'Something went wrong on the server'
  })
})

// -------------------- START SERVER --------------------

const PORT = process.env.PORT || 5001

mongoose.connect(
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wander_india'
)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Wander India API running on http://localhost:${PORT}`)
    })
  })
  .catch(error => {
    console.error('MongoDB connection failed:', error.message)
    process.exit(1)
  })
