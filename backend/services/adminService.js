import User from '../models/User.js'
import Property from '../models/Property.js'
import Booking from '../models/Booking.js'
import Review from '../models/Review.js'
import AppError from '../utils/AppError.js'
import { BOOKING_STATUSES } from '../utils/constants.js'
import { endAllSessions } from './sessionService.js'
import { refreshBookingStatuses } from './bookingService.js'
import { recalculateRating } from './reviewService.js'
import { notifyAccountStatus } from './notificationEvents.js'

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const dateOnly = (date) => date.toISOString().slice(0, 10)
const pageInfo = (total, page, limit) => ({ total, page, pages: Math.ceil(total / limit) })

// Verified customers and owners (admins and half-finished sign-ups are not counted)
const PEOPLE = { role: { $in: ['customer', 'owner'] }, isEmailVerified: true }

// [{ _id: 'pending', count: 2 }] -> { pending: 2, approved: 0, ... }
function toCounts(rows, keys) {
  const counts = Object.fromEntries(keys.map((key) => [key, 0]))
  for (const row of rows) counts[row._id] = row.count
  return counts
}

const sum = (counts) => Object.values(counts).reduce((total, n) => total + n, 0)

/* ---------- Overview ---------- */

// How many were created in each of the last 6 months (months with none show 0)
async function monthlyCounts(Model, match = {}) {
  const now = new Date()
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1))

  const rows = await Model.aggregate([
    { $match: { ...match, createdAt: { $gte: start } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
  ])

  const byMonth = new Map(
    rows.map((r) => [`${r._id.year}-${String(r._id.month).padStart(2, '0')}`, r.count])
  )

  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + i, 1))
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
    return { month: key, count: byMonth.get(key) || 0 }
  })
}

// The 10 latest things that happened on the platform
async function recentActivity() {
  const [users, properties, bookings, reviews] = await Promise.all([
    User.find(PEOPLE).sort({ createdAt: -1 }).limit(5).select('name role createdAt'),
    Property.find().sort({ createdAt: -1 }).limit(5).select('title status createdAt'),
    Booking.find().sort({ createdAt: -1 }).limit(5).select('reference propertyTitle status createdAt'),
    Review.find().sort({ createdAt: -1 }).limit(5).populate('property', 'title').select('rating property createdAt'),
  ])

  const events = [
    ...users.map((u) => ({
      type: 'user', at: u.createdAt, link: '/admin/users',
      text: `${u.name} joined as ${u.role}`,
    })),
    ...properties.map((p) => ({
      type: 'listing', at: p.createdAt, link: '/admin/properties',
      text: `New listing: ${p.title} (${p.status})`,
    })),
    ...bookings.map((b) => ({
      type: 'booking', at: b.createdAt, link: '/admin/bookings',
      text: `Booking ${b.reference} for ${b.propertyTitle} is ${b.status}`,
    })),
    ...reviews.map((r) => ({
      type: 'review', at: r.createdAt, link: '/admin/reviews',
      text: `${r.rating}-star review for ${r.property?.title ?? 'a removed listing'}`,
    })),
  ]

  return events.sort((a, b) => b.at - a.at).slice(0, 10)
}

export async function getStats() {
  await refreshBookingStatuses() // so the booking numbers are current

  const [
    customers, owners, suspended, propertyRows, hidden, bookingRows, reviews,
    valueRows, categoryRows, topProperties, bookingsByMonth, usersByMonth, recent,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer', isEmailVerified: true }),
    User.countDocuments({ role: 'owner', isEmailVerified: true }),
    User.countDocuments({ ...PEOPLE, status: 'suspended' }),
    Property.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Property.countDocuments({ status: 'approved', isActive: false }),
    Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Review.countDocuments(),
    Booking.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
    Property.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Property.find({ status: 'approved' })
      .sort({ bookingCount: -1, views: -1 })
      .limit(5)
      .select('title city views bookingCount averageRating'),
    monthlyCounts(Booking),
    monthlyCounts(User, PEOPLE),
    recentActivity(),
  ])

  const properties = toCounts(propertyRows, ['pending', 'approved', 'rejected'])
  const bookings = toCounts(bookingRows, BOOKING_STATUSES)

  return {
    users: { customers, owners, suspended },
    properties: { ...properties, total: sum(properties), hidden },
    bookings: { ...bookings, total: sum(bookings) },
    reviews,
    estimatedValue: valueRows[0]?.total ?? 0, // an estimate of agreed rent, NOT money received
    categories: categoryRows.map((r) => ({ category: r._id, count: r.count })),
    topProperties,
    bookingsByMonth,
    usersByMonth,
    recent,
  }
}

/* ---------- Users ---------- */

export async function listUsers({ role, status, q, page, limit }) {
  const filter = { role: { $in: ['customer', 'owner'] } } // admin accounts are never listed
  if (role) filter.role = role
  if (status) filter.status = status
  if (q) {
    const text = new RegExp(escapeRegex(q), 'i')
    filter.$or = [{ name: text }, { email: text }]
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('name email role status isEmailVerified createdAt')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ])

  // How many listings each owner has, and how many bookings each customer made
  const ownerIds = users.filter((u) => u.role === 'owner').map((u) => u._id)
  const customerIds = users.filter((u) => u.role === 'customer').map((u) => u._id)

  const [propertyRows, bookingRows] = await Promise.all([
    ownerIds.length
      ? Property.aggregate([{ $match: { owner: { $in: ownerIds } } }, { $group: { _id: '$owner', count: { $sum: 1 } } }])
      : [],
    customerIds.length
      ? Booking.aggregate([{ $match: { customer: { $in: customerIds } } }, { $group: { _id: '$customer', count: { $sum: 1 } } }])
      : [],
  ])

  const propertyCounts = new Map(propertyRows.map((r) => [String(r._id), r.count]))
  const bookingCounts = new Map(bookingRows.map((r) => [String(r._id), r.count]))

  const items = users.map((u) => {
    const item = u.toObject()
    if (u.role === 'owner') item.propertyCount = propertyCounts.get(String(u._id)) || 0
    else item.bookingCount = bookingCounts.get(String(u._id)) || 0
    return item
  })

  return { items, ...pageInfo(total, page, limit) }
}

export async function setUserStatus(id, { status, reason }) {
  const user = await User.findById(id)
  if (!user) throw new AppError('User not found', 404)

  if (user.role === 'admin') {
    throw new AppError('Admin accounts cannot be changed here', 403, 'FORBIDDEN')
  }
  if (user.status === status) {
    throw new AppError(`This account is already ${status}`, 409, 'INVALID_STATUS')
  }

  user.status = status
  await user.save()

  if (status === 'suspended') {
    await endAllSessions(user._id) // logged out everywhere
    if (user.role === 'owner') {
      // Their live listings are hidden. Reactivating does NOT re-publish them: the owner clicks Show.
      await Property.updateMany(
        { owner: user._id, status: 'approved', isActive: true },
        { $set: { isActive: false } }
      )
    }
  }

  notifyAccountStatus(user, status === 'suspended', reason) // an email. We do not wait for it.
  return user
}

/* ---------- Listings ---------- */

const LIST_FIELDS = {
  title: 1, category: 1, city: 1, state: 1, price: 1, pricingPeriod: 1, status: 1, isActive: 1,
  rejectionReason: 1, views: 1, bookingCount: 1, createdAt: 1, owner: 1,
  images: { $slice: 1 },
}

export async function listProperties({ status, q, page, limit }) {
  const filter = {}
  if (status) filter.status = status
  if (q) {
    const text = new RegExp(escapeRegex(q), 'i')
    filter.$or = [{ title: text }, { city: text }]
  }

  const [items, total] = await Promise.all([
    Property.find(filter, LIST_FIELDS)
      .sort(status === 'pending' ? { createdAt: 1 } : { createdAt: -1 }) // oldest waiting first
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('owner', 'name email'),
    Property.countDocuments(filter),
  ])

  return { items, ...pageInfo(total, page, limit) }
}

// Everything, so the admin can review a listing that the public cannot see yet
export async function getPropertyDetail(id) {
  const property = await Property.findById(id).populate('owner', 'name email')
  if (!property) throw new AppError('Property not found', 404)
  return property
}

/* ---------- Bookings (read-only, and without the guest's contact details) ---------- */

export async function listBookings({ status, q, page, limit }) {
  await refreshBookingStatuses()

  const filter = {}
  if (status) filter.status = status
  if (q) {
    const text = new RegExp(escapeRegex(q), 'i')
    filter.$or = [{ reference: text }, { propertyTitle: text }]
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('owner', 'name'),
    Booking.countDocuments(filter),
  ])

  const items = bookings.map((b) => ({
    _id: b._id,
    reference: b.reference,
    property: b.property,
    propertyTitle: b.propertyTitle,
    propertyCity: b.propertyCity,
    status: b.status,
    checkIn: dateOnly(b.checkIn),
    checkOut: dateOnly(b.checkOut),
    guests: b.guests,
    totalAmount: b.totalAmount,
    cancelledBy: b.cancelledBy,
    createdAt: b.createdAt,
    customerName: b.customerContact?.name, // a name only. No phone, WhatsApp or email.
    ownerName: b.owner?.name,
  }))

  return { items, ...pageInfo(total, page, limit) }
}

/* ---------- Reviews ---------- */

export async function listReviews({ page, limit }) {
  const [reviews, total] = await Promise.all([
    Review.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('property', 'title')
      .populate('customer', 'name email'),
    Review.countDocuments(),
  ])

  const items = reviews.map((r) => ({
    _id: r._id,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt,
    propertyId: r.property?._id,
    propertyTitle: r.property?.title ?? 'Removed listing',
    author: r.customer?.name ?? 'Unknown',
    authorEmail: r.customer?.email,
  }))

  return { items, ...pageInfo(total, page, limit) }
}

export async function removeReview(id) {
  const review = await Review.findById(id)
  if (!review) throw new AppError('Review not found', 404)

  await review.deleteOne()
  await recalculateRating(review.property) // the star rating is worked out again from the rest
}