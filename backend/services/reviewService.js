import Review from '../models/Review.js'
import Booking from '../models/Booking.js'
import Property from '../models/Property.js'
import AppError from '../utils/AppError.js'
import { refreshBookingStatuses } from './bookingService.js'
import { notifyReviewReceived } from './notificationEvents.js'

// Works out a property's star rating from ALL its reviews (the admin also uses this in Phase 9)
export async function recalculateRating(propertyId) {
  const [row] = await Review.aggregate([
    { $match: { property: propertyId } },
    { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ])

  await Property.updateOne(
    { _id: propertyId },
    {
      $set: {
        averageRating: row ? Math.round(row.average * 10) / 10 : 0, // one decimal: 4.5
        reviewCount: row ? row.count : 0,
      },
    }
  )
}

export async function createReview(user, { bookingId, rating, comment }) {
  await refreshBookingStatuses() // a finished stay becomes "completed"

  const booking = await Booking.findById(bookingId)
  // Someone else's booking looks like "not found"
  if (!booking || !booking.customer.equals(user._id)) throw new AppError('Booking not found', 404)

  if (booking.status !== 'completed') {
    throw new AppError('You can review a stay after it is completed', 400, 'NOT_COMPLETED')
  }

  let review
  try {
    review = await Review.create({
      booking: booking._id,
      property: booking.property,
      customer: user._id,
      rating,
      comment: comment || '',
    })
  } catch (error) {
    // The unique index on "booking" allows only one review per stay
    if (error.code === 11000) throw new AppError('You already reviewed this stay', 409, 'ALREADY_REVIEWED')
    throw error
  }

  await recalculateRating(booking.property)

  notifyReviewReceived({
    ownerId: booking.owner,
    propertyId: booking.property,
    propertyTitle: booking.propertyTitle,
    rating,
  }) // we do not wait for it

  return review
}

// Public list. Only the first name of the reviewer is shown.
export async function listPropertyReviews(propertyId) {
  const reviews = await Review.find({ property: propertyId })
    .sort({ createdAt: -1 })
    .limit(20)
    .populate('customer', 'name')

  return reviews.map((r) => ({
    _id: r._id,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt,
    author: String(r.customer?.name || 'Guest').split(' ')[0],
  }))
}