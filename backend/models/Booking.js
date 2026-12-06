import mongoose from 'mongoose'
import { BOOKING_STATUSES, PRICING_PERIODS, CANCELLATION_POLICIES } from '../utils/constants.js'

// How to reach someone for THIS booking (can differ from their profile)
const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    whatsapp: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
  },
  { _id: false }
)

const bookingSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // Copied when booking, so history stays correct even if the listing changes or is deleted
    propertyTitle: { type: String, required: true },
    propertyCity: { type: String, required: true },
    propertyImage: { type: String, default: '' },
    cancellationPolicy: { type: String, enum: CANCELLATION_POLICIES, default: 'moderate' },

    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    nights: { type: Number, required: true, min: 1 },
    guests: { type: Number, required: true, min: 1 },

    pricingPeriod: { type: String, enum: PRICING_PERIODS, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    units: { type: Number, required: true, min: 1 },
    totalAmount: { type: Number, required: true, min: 0 }, // an ESTIMATE. No payment is taken.

    status: { type: String, enum: BOOKING_STATUSES, default: 'pending' },

    customerContact: { type: contactSchema, required: true },
    ownerContact: { type: contactSchema }, // filled when the owner accepts

    rejectionReason: { type: String, default: '' },
    cancelReason: { type: String, default: '' },
    cancelledBy: { type: String, enum: ['customer', 'owner', 'system'] },
    confirmedAt: { type: Date },
    cancelledAt: { type: Date },
  },
  { timestamps: true }
)

// Fast availability checks, and fast lists for customers and owners
bookingSchema.index({ property: 1, status: 1, checkIn: 1, checkOut: 1 })
bookingSchema.index({ customer: 1, createdAt: -1 })
bookingSchema.index({ owner: 1, status: 1, createdAt: -1 })

export default mongoose.model('Booking', bookingSchema)