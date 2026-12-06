import Booking from '../models/Booking.js'
import Property from '../models/Property.js'
import User from '../models/User.js'
import AppError from '../utils/AppError.js'
import { generateReference } from '../utils/reference.js'
import { parseDate, todayIST, nowIST, diffDays } from '../utils/dates.js'
import { CANCELLATION_HOURS, MAX_STAY_NIGHTS } from '../utils/constants.js'
import Review from '../models/Review.js'
import {
  notifyRequested, notifyConfirmed, notifyRejected, notifyCancelled, notifyCancelledBySystem,
} from './notificationEvents.js'

const PUBLIC_FILTER = { status: 'approved', isActive: true }
const HOUR_MS = 60 * 60 * 1000
const round2 = (n) => Math.round(n * 100) / 100
const dateOnly = (date) => date.toISOString().slice(0, 10) // "2026-12-25"

// Two stays overlap when each one starts before the other ends.
// Check-out day is free, so one guest can leave the morning another arrives.
const overlaps = (checkIn, checkOut) => ({ checkIn: { $lt: checkOut }, checkOut: { $gt: checkIn } })

/* ---------- Automatic status changes (no scheduler needed) ---------- */


// Finished stays become "completed". Requests nobody answered before check-in are cancelled.
export async function refreshBookingStatuses() {
  const today = todayIST()

  await Booking.updateMany(
    { status: 'confirmed', checkOut: { $lt: today } },
    { $set: { status: 'completed' } }
  )

  // One at a time, so each guest is told exactly once, even if two pages load together
  for (let i = 0; i < 50; i++) {
    const expired = await Booking.findOneAndUpdate(
      { status: 'pending', checkIn: { $lt: today } },
      {
        $set: {
          status: 'cancelled',
          cancelledBy: 'system',
          cancelReason: 'The owner did not reply before check-in.',
          cancelledAt: new Date(),
        },
      },
      { returnDocument: 'after' }
    )
    if (!expired) break
    notifyCancelledBySystem(expired) // we do not wait for it
  }
}

/* ---------- Price and availability ---------- */

export function calculatePrice(property, checkIn, checkOut) {
  const nights = diffDays(checkIn, checkOut)
  // Monthly rent: every started 30 days counts as one month
  const units = property.pricingPeriod === 'month' ? Math.max(1, Math.ceil(nights / 30)) : nights

  return {
    nights,
    units,
    unitPrice: property.price,
    pricingPeriod: property.pricingPeriod,
    totalAmount: round2(property.price * units),
  }
}

async function isAvailable(propertyId, checkIn, checkOut, excludeBookingId) {
  const filter = { property: propertyId, status: 'confirmed', ...overlaps(checkIn, checkOut) }
  if (excludeBookingId) filter._id = { $ne: excludeBookingId }
  return !(await Booking.exists(filter))
}

// Used by the search to leave out properties that are already booked on those dates
export const unavailablePropertyIds = (checkIn, checkOut) =>
  Booking.distinct('property', { status: 'confirmed', ...overlaps(checkIn, checkOut) })

// Used before deleting a property
export const hasUpcomingConfirmed = (propertyId) =>
  Booking.exists({ property: propertyId, status: 'confirmed', checkOut: { $gte: todayIST() } })

// When a listing is removed, its active bookings are cancelled and each guest is told
export async function cancelBookingsForRemovedProperty(propertyId) {
  for (let i = 0; i < 200; i++) {
    const cancelled = await Booking.findOneAndUpdate(
      { property: propertyId, status: { $in: ['pending', 'confirmed'] }, checkOut: { $gte: todayIST() } },
      {
        $set: {
          status: 'cancelled',
          cancelledBy: 'system',
          cancelReason: 'This listing was removed.',
          cancelledAt: new Date(),
        },
      },
      { returnDocument: 'after' }
    )
    if (!cancelled) break
    notifyCancelledBySystem(cancelled)
  }
}

async function loadBookable(propertyId) {
  const property = await Property.findOne({ _id: propertyId, ...PUBLIC_FILTER })
  if (!property) throw new AppError('This property is not available for booking', 404)
  return property
}

function validateStay(property, checkIn, checkOut, guests) {
  if (checkIn < todayIST()) throw new AppError('Check-in cannot be in the past', 400, 'INVALID_DATES')
  if (diffDays(checkIn, checkOut) > MAX_STAY_NIGHTS) {
    throw new AppError(`You can book up to ${MAX_STAY_NIGHTS} nights at a time`, 400, 'INVALID_DATES')
  }
  if (guests > property.maxGuests) {
    throw new AppError(`This property allows up to ${property.maxGuests} guests`, 400, 'TOO_MANY_GUESTS')
  }
}

/* ---------- Cancellation rules ---------- */

function cancelCheck(booking, role) {
  if (booking.status === 'pending') {
    return role === 'customer'
      ? { allowed: true }
      : { allowed: false, reason: 'Use Reject to decline a request.' }
  }
  if (booking.status !== 'confirmed') {
    return { allowed: false, reason: 'This booking can no longer be cancelled.' }
  }

  // The owner may cancel until the stay starts
  if (role === 'owner') {
    return booking.checkIn > todayIST()
      ? { allowed: true }
      : { allowed: false, reason: 'The stay has already started.' }
  }

  // The customer may cancel until the free cancellation window ends
  const hours = CANCELLATION_HOURS[booking.cancellationPolicy] ?? CANCELLATION_HOURS.moderate
  const deadline = new Date(booking.checkIn.getTime() - hours * HOUR_MS)

  return nowIST() <= deadline
    ? { allowed: true, deadline }
    : { allowed: false, deadline, reason: 'The free cancellation period is over. Please contact the owner.' }
}

/* ---------- What each person is allowed to see ---------- */

function toView(booking, role) {
  const view = booking.toObject()
  delete view.__v

  const confirmed = view.status === 'confirmed'

  // Contact details are shared only while a booking is Confirmed
  if (role === 'customer' && !confirmed) delete view.ownerContact
  if (role === 'owner' && !confirmed) view.customerContact = { name: view.customerContact.name }

  const check = cancelCheck(booking, role)
  view.canCancel = check.allowed
  if (!check.allowed) view.cancelBlockedReason = check.reason
  if (check.deadline) view.freeCancelUntil = dateOnly(check.deadline)

  // Dates travel as plain calendar dates
  view.checkIn = dateOnly(view.checkIn)
  view.checkOut = dateOnly(view.checkOut)
  return view
}

// Finds a booking and works out who the viewer is. Strangers get "not found".
async function loadForViewer(user, id) {
  const booking = await Booking.findById(id)
  if (!booking) throw new AppError('Booking not found', 404)

  let role = null
  if (booking.customer.equals(user._id)) role = 'customer'
  else if (booking.owner.equals(user._id)) role = 'owner'

  if (!role) throw new AppError('Booking not found', 404) // do not reveal that it exists
  return { booking, role }
}

async function loadForOwner(owner, id) {
  const { booking, role } = await loadForViewer(owner, id)
  if (role !== 'owner') throw new AppError('Only the property owner can do this', 403, 'FORBIDDEN')
  return booking
}

/* ---------- Customer actions ---------- */

export async function quoteStay(input) {
  const property = await loadBookable(input.propertyId)
  const checkIn = parseDate(input.checkIn)
  const checkOut = parseDate(input.checkOut)
  validateStay(property, checkIn, checkOut, input.guests)

  return {
    available: await isAvailable(property._id, checkIn, checkOut),
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    guests: input.guests,
    cancellationPolicy: property.cancellationPolicy,
    ...calculatePrice(property, checkIn, checkOut),
  }
}

export async function createBooking(customer, input) {
  const property = await loadBookable(input.propertyId)
  const checkIn = parseDate(input.checkIn)
  const checkOut = parseDate(input.checkOut)
  validateStay(property, checkIn, checkOut, input.guests)

  if (!(await isAvailable(property._id, checkIn, checkOut))) {
    throw new AppError('These dates are not available for this property', 409, 'NOT_AVAILABLE')
  }

  // One request per customer for the same dates is enough
  const duplicate = await Booking.exists({
    customer: customer._id,
    property: property._id,
    status: { $in: ['pending', 'confirmed'] },
    ...overlaps(checkIn, checkOut),
  })
  if (duplicate) {
    throw new AppError('You already have a booking request for these dates', 409, 'DUPLICATE_BOOKING')
  }

  const contact = {
    name: input.name,
    phone: input.phone,
    whatsapp: input.whatsapp || input.phone,
    email: input.email,
  }

  // The price is always calculated here. We never trust a price from the browser.
  const price = calculatePrice(property, checkIn, checkOut)

  let booking
  for (let attempt = 0; attempt < 5 && !booking; attempt++) {
    try {
      booking = await Booking.create({
        reference: generateReference(),
        property: property._id,
        customer: customer._id,
        owner: property.owner,
        propertyTitle: property.title,
        propertyCity: property.city,
        propertyImage: property.images?.[0]?.url ?? '',
        cancellationPolicy: property.cancellationPolicy,
        checkIn,
        checkOut,
        guests: input.guests,
        ...price,
        customerContact: contact,
      })
    } catch (error) {
      if (error.code !== 11000) throw error // retry only if the random reference clashed
    }
  }
  if (!booking) throw new AppError('Could not create the booking. Please try again.', 500)

  // "Also save this phone number to my profile"
  let user = customer
  if (input.saveToProfile && customer.phone !== input.phone) {
    user = await User.findByIdAndUpdate(customer._id, { phone: input.phone }, { returnDocument: 'after' })
  }
  notifyRequested(booking) // emails and the in-app notice. We do not wait, and a failure never breaks the booking.
  return { booking: toView(booking, 'customer'), user }
}

export async function listCustomerBookings(user, status) {
  await refreshBookingStatuses()
  const filter = { customer: user._id }
  if (status) filter.status = status

  const bookings = await Booking.find(filter).sort({ createdAt: -1 }).limit(100)
  return bookings.map((b) => toView(b, 'customer'))
}

/* ---------- Owner actions ---------- */

export async function listOwnerBookings(user, status) {
  await refreshBookingStatuses()
  const filter = { owner: user._id }
  if (status) filter.status = status

  const bookings = await Booking.find(filter).sort({ createdAt: -1 }).limit(100)
  return bookings.map((b) => toView(b, 'owner'))
}

export async function ownerStats(user) {
  await refreshBookingStatuses()

  const rows = await Booking.aggregate([
    { $match: { owner: user._id } },
    { $group: { _id: '$status', count: { $sum: 1 }, value: { $sum: '$totalAmount' } } },
  ])

  const counts = { pending: 0, confirmed: 0, rejected: 0, cancelled: 0, completed: 0 }
  let estimatedValue = 0 // an estimate of agreed rent, NOT money received
  for (const row of rows) {
    counts[row._id] = row.count
    if (row._id === 'confirmed' || row._id === 'completed') estimatedValue += row.value
  }
  return { counts, estimatedValue: round2(estimatedValue) }
}

export async function acceptBooking(owner, id, contact) {
  await refreshBookingStatuses()
  const booking = await loadForOwner(owner, id)

  if (booking.status !== 'pending') {
    throw new AppError(`This request is already ${booking.status}`, 409, 'INVALID_STATUS')
  }
  if (!(await isAvailable(booking.property, booking.checkIn, booking.checkOut, booking._id))) {
    throw new AppError(
      'You already have a confirmed booking that overlaps these dates',
      409,
      'NOT_AVAILABLE'
    )
  }

  // The "status: pending" condition makes sure two clicks cannot both succeed
  const updated = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'pending' },
    {
      $set: {
        status: 'confirmed',
        confirmedAt: new Date(),
        ownerContact: {
          name: contact.name,
          phone: contact.phone,
          whatsapp: contact.whatsapp || contact.phone,
          email: contact.email,
        },
      },
    },
    { returnDocument: 'after' }
  )
  if (!updated) throw new AppError('This request was just updated. Please refresh.', 409, 'INVALID_STATUS')

  // A confirmed booking makes the property more popular (used by "Trending")
  await Property.updateOne({ _id: booking.property }, { $inc: { bookingCount: 1, popularityScore: 20 } })
  notifyConfirmed(updated)
  return toView(updated, 'owner')
}

export async function rejectBooking(owner, id, reason) {
  await refreshBookingStatuses()
  const booking = await loadForOwner(owner, id)

  const updated = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'pending' },
    { $set: { status: 'rejected', rejectionReason: reason || '' } },
    { returnDocument: 'after' }
  )
  if (!updated) throw new AppError(`This request is already ${booking.status}`, 409, 'INVALID_STATUS')
  notifyRejected(updated)
  return toView(updated, 'owner')
}

/* ---------- Shared actions ---------- */

export async function getBooking(user, id) {
  await refreshBookingStatuses()
  const { booking, role } = await loadForViewer(user, id)
  const view = toView(booking, role)
  view.reviewed = !!(await Review.exists({ booking: booking._id })) // lets the page show "Leave a review" only once
  // The address text is shared only with the guest, and only while the booking is Confirmed
  if (role === 'customer' && booking.status === 'confirmed') {
    const property = await Property.findById(booking.property).select('address city state country mapsLink')
    if (property) {
      view.location = {
        address: property.address,
        city: property.city,
        state: property.state,
        country: property.country,
        mapsLink: property.mapsLink,
      }
    }
  }

  return { booking: view, role }
}

export async function cancelBooking(user, id, reason) {
  await refreshBookingStatuses()
  const { booking, role } = await loadForViewer(user, id)

  const check = cancelCheck(booking, role)
  if (!check.allowed) throw new AppError(check.reason, 400, 'CANNOT_CANCEL')

  const wasConfirmed = booking.status === 'confirmed'

  // Only cancel if the status is still what we just checked
  const updated = await Booking.findOneAndUpdate(
    { _id: booking._id, status: booking.status },
    { $set: { status: 'cancelled', cancelledBy: role, cancelReason: reason || '', cancelledAt: new Date() } },
    { returnDocument: 'after' }
  )
  if (!updated) throw new AppError('This booking was just updated. Please refresh.', 409, 'INVALID_STATUS')

  // Undo the popularity points that were added when it was confirmed
  if (wasConfirmed) {
    await Property.updateOne(
      { _id: booking.property, bookingCount: { $gt: 0 }, popularityScore: { $gte: 20 } },
      { $inc: { bookingCount: -1, popularityScore: -20 } }
    )
  }
  notifyCancelled(updated, role)
  return toView(updated, role)
}