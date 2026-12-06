import mongoose from 'mongoose'

const otpSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  purpose: { type: String, enum: ['verify_email', 'reset_password'], required: true },
  otpHash: { type: String, required: true }, // we never store the real code
  attempts: { type: Number, default: 0 },
  lastSentAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
})

// One active OTP per user per purpose
otpSchema.index({ user: 1, purpose: 1 }, { unique: true })
// MongoDB deletes the document automatically after expiresAt
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export default mongoose.model('Otp', otpSchema)