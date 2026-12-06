import 'dotenv/config'
import mongoose from 'mongoose'
import User from '../models/User.js'

const emails = process.argv.slice(2).map((email) => email.toLowerCase())

if (emails.length === 0) {
  console.log('Usage: npm run mark:demo -- customer@example.com owner@example.com')
  process.exit(1)
}

await mongoose.connect(process.env.MONGO_URI)

// Only customer and owner accounts can be demo accounts. The admin never can.
const result = await User.updateMany(
  { email: { $in: emails }, role: { $in: ['customer', 'owner'] } },
  { $set: { isDemo: true } }
)

console.log(`Marked ${result.modifiedCount} account(s) as demo.`)
await mongoose.disconnect()