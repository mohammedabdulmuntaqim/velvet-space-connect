import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema(
  {
    // unique: one review per booking
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', trim: true, maxlength: 1000 },
  },
  { timestamps: true }
)

reviewSchema.index({ property: 1, createdAt: -1 })

export default mongoose.model('Review', reviewSchema)