import 'dotenv/config'
import mongoose from 'mongoose'
import User from '../models/User.js'
import Property from '../models/Property.js'
import Booking from '../models/Booking.js'
import Wishlist from '../models/Wishlist.js'
import Notification from '../models/Notification.js'

const cutoffText = process.argv[2]
// Accepts "2026-12-11" (start of that day, UTC) or a full time such as "2026-12-11T00:00:00+05:30"
const cutoff = new Date(cutoffText)

if (!cutoffText || Number.isNaN(cutoff.getTime())) {
  console.log('Usage: npm run reset:demo -- "2026-12-11T00:00:00+05:30"')
  console.log('Removes demo activity created AFTER that time. Use the time you finished setting up the demo.')
  process.exit(1)
}

await mongoose.connect(process.env.MONGO_URI)

const demoUsers = await User.find({ isDemo: true }).select('email')
console.log('Demo accounts found:', demoUsers.map((u) => u.email).join(', ') || 'none')

if (demoUsers.length === 0) {
  await mongoose.disconnect()
  process.exit(1)
}

console.log('Removing demo activity created after:', cutoff.toISOString())

const demoIds = demoUsers.map((u) => u._id)
const properties = await Property.find({ owner: { $in: demoIds } }).select('_id')
const propertyIds = properties.map((p) => p._id)
const after = { createdAt: { $gt: cutoff } }

const bookings = await Booking.deleteMany({
  ...after,
  $or: [{ customer: { $in: demoIds } }, { property: { $in: propertyIds } }],
})
const wishlist = await Wishlist.deleteMany({ ...after, user: { $in: demoIds } })
const notifications = await Notification.deleteMany({ ...after, user: { $in: demoIds } })

console.log(
  `Removed ${bookings.deletedCount} booking(s), ${wishlist.deletedCount} wishlist item(s), ${notifications.deletedCount} notification(s).`
)
await mongoose.disconnect()