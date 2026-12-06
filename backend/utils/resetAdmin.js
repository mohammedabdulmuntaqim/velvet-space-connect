import 'dotenv/config'
import mongoose from 'mongoose'
import User from '../models/User.js'
import Session from '../models/Session.js'

const name = process.env.ADMIN_NAME || 'Platform Admin'
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD

if (!email || !password || password.length < 8) {
  console.log('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 8 characters) in backend/.env first.')
  process.exit(1)
}

await mongoose.connect(process.env.MONGO_URI)

// Show what exists (emails only)
const admins = await User.find({ role: 'admin' }).select('email')
console.log('Admin accounts found:', admins.map((a) => a.email).join(', ') || 'none')

// The wanted email must not belong to a customer or owner
const sameEmail = await User.findOne({ email })
if (sameEmail && sameEmail.role !== 'admin') {
  console.log(`${email} is already a ${sameEmail.role} account. Use a different ADMIN_EMAIL.`)
  await mongoose.disconnect()
  process.exit(1)
}

// Use the admin with that email, otherwise the first admin, otherwise create one
let admin = sameEmail || (await User.findOne({ role: 'admin' }))

if (admin) {
  admin.name = name
  admin.email = email
  admin.password = password // hashed automatically when saved
  admin.status = 'active'
  admin.isEmailVerified = true
  await admin.save()
  await Session.deleteMany({ user: admin._id })
  console.log(`Admin updated: ${email}`)
} else {
  await User.create({ name, email, password, role: 'admin', isEmailVerified: true })
  console.log(`Admin created: ${email}`)
}

await mongoose.disconnect()