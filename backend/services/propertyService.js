import Property from '../models/Property.js'
import Wishlist from '../models/Wishlist.js'
import AppError from '../utils/AppError.js'
import { uploadBuffer, deleteImages } from '../utils/cloudinaryUpload.js'
import { MAX_IMAGES } from '../utils/constants.js'
import { parseDate } from '../utils/dates.js'
import {
  unavailablePropertyIds, hasUpcomingConfirmed, cancelBookingsForRemovedProperty,
} from './bookingService.js'
import {
  notifyListingDecision, notifyAdminsNewListing, notifyListingRemoved,
} from './notificationEvents.js'

const PUBLIC_FILTER = { status: 'approved', isActive: true }

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Upload all files. If any fail, delete the ones that succeeded (no orphan images).
async function uploadMany(files = []) {
  const results = await Promise.allSettled(files.map((f) => uploadBuffer(f.buffer)))
  const uploaded = results.filter((r) => r.status === 'fulfilled').map((r) => r.value)

  if (uploaded.length !== files.length) {
    await deleteImages(uploaded.map((img) => img.publicId))
    throw new AppError('Image upload failed. Please try again.', 502, 'UPLOAD_FAILED')
  }
  return uploaded
}

// Finds a property and makes sure the logged-in user OWNS it
async function findOwned(userId, id) {
  const property = await Property.findById(id)
  if (!property) throw new AppError('Property not found', 404)
  if (!property.owner.equals(userId)) {
    throw new AppError('You can only manage your own properties', 403, 'FORBIDDEN')
  }
  return property
}

/* ---------- Owner actions ---------- */

export async function addProperty(ownerId, data, files) {
  if (!files?.length) throw new AppError('Upload at least one image', 400, 'NO_IMAGES')

  const images = await uploadMany(files)

  let property
  try {
    property = await Property.create({ ...data, owner: ownerId, images })
  } catch (error) {
    await deleteImages(images.map((img) => img.publicId))
    throw error
  }

  notifyAdminsNewListing(property) // the admins see it waiting. We do not wait for this.
  return property
}

export async function editProperty(ownerId, id, { removeImages, ...data }, files = []) {
  const property = await findOwned(ownerId, id)

  const toRemove = property.images.filter((img) => removeImages.includes(img.publicId))
  const kept = property.images.filter((img) => !removeImages.includes(img.publicId))

  if (kept.length + files.length < 1) throw new AppError('A property needs at least one image', 400)
  if (kept.length + files.length > MAX_IMAGES) {
    throw new AppError(`A property can have at most ${MAX_IMAGES} images`, 400)
  }

  const uploaded = await uploadMany(files)

  // Only change fields that were really sent
  const changes = Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined))
  property.set(changes)
  property.images = [...kept, ...uploaded]

  // A rejected listing goes back for review once the owner fixes it
  const resubmitted = property.status === 'rejected'
  if (resubmitted) {
    property.status = 'pending'
    property.rejectionReason = ''
  }

  try {
    await property.save()
  } catch (error) {
    await deleteImages(uploaded.map((img) => img.publicId))
    throw error
  }

  await deleteImages(toRemove.map((img) => img.publicId)) // only after the save succeeded
  if (resubmitted) notifyAdminsNewListing(property)
  return property
}

export async function changeActive(ownerId, id, isActive) {
  const property = await findOwned(ownerId, id)
  property.isActive = isActive
  await property.save()
  return property
}

// Owner deletes their own; admin may delete any (inappropriate listings)
export async function removeProperty(user, id) {
  const property = await Property.findById(id)
  if (!property) throw new AppError('Property not found', 404)

  if (user.role !== 'admin' && !property.owner.equals(user._id)) {
    throw new AppError('You can only delete your own properties', 403, 'FORBIDDEN')
  }

  // Owners must finish or cancel confirmed stays first. An admin may remove a listing anyway.
  if (user.role !== 'admin' && (await hasUpcomingConfirmed(property._id))) {
    throw new AppError(
      'This property has upcoming confirmed bookings. Hide it instead, or cancel those bookings first.',
      409,
      'HAS_BOOKINGS'
    )
  }

  await cancelBookingsForRemovedProperty(property._id)
  await Wishlist.deleteMany({ property: property._id })
  await deleteImages(property.images.map((img) => img.publicId))
  await property.deleteOne()

  // When an administrator removes someone else's listing, the owner is told
  if (user.role === 'admin' && !property.owner.equals(user._id)) notifyListingRemoved(property)
}

// Owners see their own listings with all details
export const fetchOwnerProperties = (ownerId) =>
  Property.find({ owner: ownerId }).sort({ createdAt: -1 })

export const fetchOwnerProperty = (ownerId, id) => findOwned(ownerId, id)

/* ---------- Admin actions ---------- */

export async function changeStatus(id, status, rejectionReason) {
  const property = await Property.findById(id)
  if (!property) throw new AppError('Property not found', 404)

  const changed = property.status !== status
  property.status = status
  property.rejectionReason = status === 'rejected' ? rejectionReason : ''
  await property.save()

  // The owner is told about every approval or rejection
  if (changed && status !== 'pending') notifyListingDecision(property)
  return property
}



/* ---------- Public search ---------- */

// Only the fields a card needs
const CARD_FIELDS = {
  title: 1, category: 1, city: 1, state: 1, price: 1, pricingPeriod: 1,
  averageRating: 1, reviewCount: 1, maxGuests: 1, bedrooms: 1, createdAt: 1,
  images: { $slice: 1 }, // cards only need the cover image
}

// _id at the end keeps the order stable between pages
const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  popular: { popularityScore: -1, createdAt: -1, _id: -1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: -1 },
  rating: { averageRating: -1, reviewCount: -1, _id: -1 },
}

// Turns the validated search options into a MongoDB filter
function buildFilter({ location, category, period, minPrice, maxPrice, guests, bedrooms, rating, amenities }) {
  const filter = { ...PUBLIC_FILTER }

  if (category) filter.category = category
  if (period) filter.pricingPeriod = period

  if (location) {
    // escapeRegex makes sure the visitor's text is treated as plain text, not as a pattern
    const text = new RegExp(escapeRegex(location), 'i')
    filter.$or = [{ city: text }, { state: text }, { country: text }, { title: text }]
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {}
    if (minPrice !== undefined) filter.price.$gte = minPrice
    if (maxPrice !== undefined) filter.price.$lte = maxPrice
  }

  if (guests) filter.maxGuests = { $gte: guests }
  if (bedrooms) filter.bedrooms = { $gte: bedrooms }
  if (rating) filter.averageRating = { $gte: rating }
  if (amenities?.length) filter.amenities = { $all: amenities } // must have ALL chosen amenities

  return filter
}

export async function fetchPublicList(query) {
  const { sort, page, limit, checkIn, checkOut } = query
  const filter = buildFilter(query)

  // Leave out properties that already have a confirmed booking on these dates
  if (checkIn && checkOut) {
    const busy = await unavailablePropertyIds(parseDate(checkIn), parseDate(checkOut))
    if (busy.length) filter._id = { $nin: busy }
  }

  const [items, total] = await Promise.all([
    Property.find(filter, CARD_FIELDS)
      .sort(SORTS[sort])
      .skip((page - 1) * limit)
      .limit(limit),
    Property.countDocuments(filter),
  ])

  return { items, total, page, pages: Math.ceil(total / limit) }
}

export async function fetchPublicProperty(id) {
  const property = await Property.findOneAndUpdate(
    { _id: id, ...PUBLIC_FILTER },
    { $inc: { views: 1, popularityScore: 1 } }, // each visit counts as a view
    { returnDocument: 'after' }
  ).populate('owner', 'name createdAt') // NOTE: no phone or email

  if (!property) throw new AppError('Property not found', 404)
  return property
}