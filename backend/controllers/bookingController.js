import {
  quoteStay, createBooking, listCustomerBookings, listOwnerBookings, ownerStats,
  acceptBooking, rejectBooking, getBooking, cancelBooking,
} from '../services/bookingService.js'
import { bookingListQuerySchema } from '../validators/bookingValidators.js'

export const quote = async (req, res) => {
  const result = await quoteStay(req.body)
  res.json({ success: true, quote: result })
}

export const create = async (req, res) => {
  const { booking, user } = await createBooking(req.user, req.body)
  res.status(201).json({
    success: true,
    message: 'Booking request sent. The owner will reply soon.',
    booking,
    user, // the profile may have a new phone number
  })
}

export const listMine = async (req, res) => {
  const { status } = bookingListQuerySchema.parse(req.query)
  const bookings = await listCustomerBookings(req.user, status)
  res.json({ success: true, bookings })
}

export const listForOwner = async (req, res) => {
  const { status } = bookingListQuerySchema.parse(req.query)
  const bookings = await listOwnerBookings(req.user, status)
  res.json({ success: true, bookings })
}

export const stats = async (req, res) => {
  const result = await ownerStats(req.user)
  res.json({ success: true, ...result })
}

export const getOne = async (req, res) => {
  const { booking, role } = await getBooking(req.user, req.params.id)
  res.json({ success: true, role, booking })
}

export const accept = async (req, res) => {
  const booking = await acceptBooking(req.user, req.params.id, req.body)
  res.json({ success: true, message: 'Booking confirmed', booking })
}

export const reject = async (req, res) => {
  const booking = await rejectBooking(req.user, req.params.id, req.body.reason)
  res.json({ success: true, message: 'Booking rejected', booking })
}

export const cancel = async (req, res) => {
  const booking = await cancelBooking(req.user, req.params.id, req.body.reason)
  res.json({ success: true, message: 'Booking cancelled', booking })
}