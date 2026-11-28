
import 'dotenv/config'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  name: String,
  email: {
    type: String,
    unique: true,
    lowercase: true
  },
  password: String,
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  }
}, { timestamps: true })

const User = mongoose.model('User', userSchema)

async function createAdmin() {
  const { MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env

  if (!MONGODB_URI || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Set MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env')
  }

  if (ADMIN_PASSWORD.length < 12) {
    throw new Error('Admin password must contain at least 12 characters')
  }

  await mongoose.connect(MONGODB_URI)
  await User.updateMany(
  { role: { $exists: false } },
  { $set: { role: 'user' } }
)

  const email = ADMIN_EMAIL.trim().toLowerCase()
  const password = await bcrypt.hash(ADMIN_PASSWORD, 12)

  const existingUser = await User.findOne({ email })

  if (existingUser) {
    existingUser.name = ADMIN_NAME
    existingUser.password = password
    existingUser.role = 'admin'
    await existingUser.save()

    console.log('Existing account updated with admin access.')
  } else {
    await User.create({
      name: ADMIN_NAME,
      email,
      password,
      role: 'admin'
    })

    console.log('Admin account created successfully.')
  }

  await mongoose.disconnect()
}

createAdmin().catch(async error => {
  console.error('Admin setup failed:', error.message)
  await mongoose.disconnect()
  process.exit(1)
})
