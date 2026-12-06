import { z } from 'zod'
import { phoneSchema } from './authValidators.js'
import { parseDate } from '../utils/dates.js'
import { BOOKING_STATUSES } from '../utils/constants.js'

const emptyToUndefined = (value) => (value === '' ? undefined : value)

// A real calendar date written like 2026-12-25
const dateText = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid date')
  .refine((value) => {
    const date = parseDate(value)
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  }, 'Choose a valid date')

const stayShape = {
  propertyId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid property'),
  checkIn: dateText,
  checkOut: dateText,
  guests: z.coerce.number().int('Guests must be a whole number').min(1, 'At least 1 guest').max(100),
}

// Text dates in this format compare correctly as plain text
const checkOutAfterCheckIn = (data) => data.checkOut > data.checkIn
const orderMessage = { message: 'Check-out must be after check-in', path: ['checkOut'] }

export const quoteSchema = z.object(stayShape).refine(checkOutAfterCheckIn, orderMessage)

// The "Confirm your details" step. WhatsApp is optional and defaults to the phone number.
const contactShape = {
  name: z.string().trim().min(2, 'Enter your name').max(60),
  phone: phoneSchema,
  whatsapp: z.preprocess(emptyToUndefined, phoneSchema.optional()),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
}

export const createBookingSchema = z
  .object({ ...stayShape, ...contactShape, saveToProfile: z.boolean().default(false) })
  .refine(checkOutAfterCheckIn, orderMessage)

// The owner confirms their own contact details when accepting
export const acceptSchema = z.object(contactShape)

// Used for reject and cancel
export const reasonSchema = z.object({
  reason: z.preprocess(emptyToUndefined, z.string().trim().max(300).optional()),
})

export const bookingListQuerySchema = z.object({
  status: z.preprocess(emptyToUndefined, z.enum(BOOKING_STATUSES).optional()),
})