import mongoose from 'mongoose'
import {
  CATEGORIES, AMENITIES, PRICING_PERIODS, CANCELLATION_POLICIES, MAX_IMAGES,
} from '../utils/constants.js'

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false }
)

const propertySchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 100 },
    description: { type: String, required: true, trim: true, minlength: 30, maxlength: 3000 },
    category: { type: String, enum: CATEGORIES, required: true },

    address: { type: String, required: true, trim: true, maxlength: 200 },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    country: { type: String, default: 'India', trim: true },

    // Google Maps link pasted by the owner (required). Shown publicly as "Get directions".
    mapsLink: { type: String, required: [true, 'Google Maps link is required'], trim: true, maxlength: 300 },

    price: { type: Number, required: true, min: 1 },
    pricingPeriod: { type: String, enum: PRICING_PERIODS, default: 'night' },

    maxGuests: { type: Number, required: true, min: 1 },
    bedrooms: { type: Number, default: 0, min: 0 },
    bathrooms: { type: Number, default: 0, min: 0 },

    amenities: [{ type: String, enum: AMENITIES }],
    rules: [{ type: String, trim: true, maxlength: 200 }],
    cancellationPolicy: { type: String, enum: CANCELLATION_POLICIES, default: 'moderate' },

    images: {
      type: [imageSchema],
      validate: [
        (arr) => arr.length >= 1 && arr.length <= MAX_IMAGES,
        `A property needs 1 to ${MAX_IMAGES} images`,
      ],
    },

    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    rejectionReason: { type: String, default: '' },
    isActive: { type: Boolean, default: true }, // owner can hide a listing

    // Popularity signals (used for "Trending" and "Most popular")
    views: { type: Number, default: 0 },
    bookingCount: { type: Number, default: 0 },
    popularityScore: { type: Number, default: 0 }, // +1 per view, +20 per confirmed booking
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
)

// Indexes make the most common queries fast
propertySchema.index({ status: 1, isActive: 1, category: 1, city: 1 })
propertySchema.index({ status: 1, isActive: 1, createdAt: -1 })
propertySchema.index({ status: 1, isActive: 1, popularityScore: -1 })
propertySchema.index({ price: 1 })

export default mongoose.model('Property', propertySchema)