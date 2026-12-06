import mongoose from 'mongoose'

// One row = one saved property for one customer
const wishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  },
  { timestamps: true }
)

// The same property cannot be saved twice
wishlistSchema.index({ user: 1, property: 1 }, { unique: true })

export default mongoose.model('Wishlist', wishlistSchema)