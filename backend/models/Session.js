import mongoose from 'mongoose'

const sessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true }, // hash of the refresh token
    userAgent: { type: String, default: 'Unknown device' },
    ip: { type: String },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
)

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }) // auto-cleanup

export default mongoose.model('Session', sessionSchema)