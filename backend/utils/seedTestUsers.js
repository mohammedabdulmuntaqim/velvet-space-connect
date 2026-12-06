import 'dotenv/config'
import mongoose from 'mongoose'
import User from '../models/User.js'
import Property from '../models/Property.js'
import Booking from '../models/Booking.js'
import Review from '../models/Review.js'
import Wishlist from '../models/Wishlist.js'
import Notification from '../models/Notification.js'
import Session from '../models/Session.js'
import Otp from '../models/Otp.js'
import { deleteImages } from './cloudinaryUpload.js'

if (process.env.NODE_ENV === 'production') {
  console.log('Test accounts are for development only. Stopped.')
  process.exit(1)
}

const PASSWORD = 'Test@12345'

const ACCOUNTS = [
  { name: 'Test Customer One', email: 'customer1@velvettest.com', role: 'customer' },
  { name: 'Test Customer Two', email: 'customer2@velvettest.com', role: 'customer' },
  { name: 'Test Owner One', email: 'owner1@velvettest.com', role: 'owner', phone: '+918123456789' },
  { name: 'Test Owner Two', email: 'owner2@velvettest.com', role: 'owner', phone: '+447400123456' },
]
const emails = ACCOUNTS.map((account) => account.email)

await mongoose.connect(process.env.MONGO_URI)

if (process.argv.includes('--remove')) {
  // Remove the test accounts and everything connected to them
  const users = await User.find({ email: { $in: emails } }).select('_id')
  const userIds = users.map((u) => u._id)

  const properties = await Property.find({ owner: { $in: userIds } }).select('images')
  const propertyIds = properties.map((p) => p._id)

  // The photos on Cloudinary are removed too
  await deleteImages(properties.flatMap((p) => p.images.map((img) => img.publicId)))

  await Promise.all([
    Property.deleteMany({ owner: { $in: userIds } }),
    Booking.deleteMany({ $or: [{ customer: { $in: userIds } }, { owner: { $in: userIds } }] }),
    Review.deleteMany({ $or: [{ customer: { $in: userIds } }, { property: { $in: propertyIds } }] }),
    Wishlist.deleteMany({ $or: [{ user: { $in: userIds } }, { property: { $in: propertyIds } }] }),
    Notification.deleteMany({ user: { $in: userIds } }),
    Session.deleteMany({ user: { $in: userIds } }),
    Otp.deleteMany({ user: { $in: userIds } }),
  ])

  const result = await User.deleteMany({ _id: { $in: userIds } })
  console.log(`Removed ${result.deletedCount} test account(s) and their data.`)
} else {
  for (const account of ACCOUNTS) {
    if (await User.findOne({ email: account.email })) {
      console.log(`Already exists: ${account.email}`)
      continue
    }
    await User.create({ ...account, password: PASSWORD, isEmailVerified: true })
    console.log(`Created: ${account.email}`)
  }
  console.log(`Password for all of them: ${PASSWORD}`)
}

await mongoose.disconnect()