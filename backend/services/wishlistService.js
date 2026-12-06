import Wishlist from '../models/Wishlist.js'
import Property from '../models/Property.js'
import AppError from '../utils/AppError.js'

const PUBLIC_FILTER = { status: 'approved', isActive: true }

// Only what a card needs. No address and no coordinates.
const CARD_SELECT = {
  title: 1, category: 1, city: 1, state: 1, price: 1, pricingPeriod: 1,
  averageRating: 1, reviewCount: 1, maxGuests: 1, bedrooms: 1, createdAt: 1,
  images: { $slice: 1 },
}

// Full cards for the Wishlist page. Listings that are no longer public are skipped.
export async function listWishlist(userId) {
  const rows = await Wishlist.find({ user: userId })
    .sort({ createdAt: -1 })
    .populate({ path: 'property', match: PUBLIC_FILTER, select: CARD_SELECT })

  return rows.map((row) => row.property).filter(Boolean)
}

// Only the ids, so every heart button knows if it should be filled
export async function listWishlistIds(userId) {
  const rows = await Wishlist.find({ user: userId }).select('property')
  return rows.map((row) => String(row.property))
}

export async function addToWishlist(userId, propertyId) {
  const exists = await Property.exists({ _id: propertyId, ...PUBLIC_FILTER })
  if (!exists) throw new AppError('Property not found', 404)

  // Saving it twice does nothing
  await Wishlist.updateOne(
    { user: userId, property: propertyId },
    { $setOnInsert: { user: userId, property: propertyId } },
    { upsert: true }
  )
}

export const removeFromWishlist = (userId, propertyId) =>
  Wishlist.deleteOne({ user: userId, property: propertyId })