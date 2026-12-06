import { z } from 'zod'
import {
  CATEGORIES, AMENITIES, PRICING_PERIODS, CANCELLATION_POLICIES, MAX_IMAGES,
} from '../utils/constants.js'
import { isGoogleMapsLink } from '../utils/mapsLink.js'

// Forms with files send arrays as JSON text, like '["Wi-Fi","Parking"]'. Convert them back.
const jsonArray = (itemSchema, max) =>
  z.preprocess((value) => {
    if (typeof value !== 'string') return value
    try {
      return JSON.parse(value)
    } catch {
      return value // stays a string, so validation fails with a clear error
    }
  }, z.array(itemSchema).max(max))

// An empty box in a form or URL ("?minPrice=") means "not set"
const emptyToUndefined = (value) => (value === '' ? undefined : value)

const baseShape = {
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(100),
  description: z.string().trim().min(30, 'Description must be at least 30 characters').max(3000),
  category: z.enum(CATEGORIES),
  address: z.string().trim().min(5, 'Enter the address').max(200),
  city: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(60),
  country: z.string().trim().min(2).max(60).default('India'),
  // Required. Only real https Google Maps links are accepted.
  mapsLink: z
    .string()
    .trim()
    .min(1, 'Add your Google Maps link')
    .max(300, 'The link is too long')
    .refine((value) => isGoogleMapsLink(value), 'Paste a Google Maps link, for example https://maps.app.goo.gl/...'),
  price: z.coerce.number().positive('Price must be more than 0').max(10000000),
  pricingPeriod: z.enum(PRICING_PERIODS).default('night'),
  maxGuests: z.coerce.number().int().min(1).max(100),
  bedrooms: z.coerce.number().int().min(0).max(50).default(0),
  bathrooms: z.coerce.number().int().min(0).max(50).default(0),
  amenities: jsonArray(z.enum(AMENITIES), 20).default([]),
  rules: jsonArray(z.string().trim().min(1).max(200), 10).default([]),
  cancellationPolicy: z.enum(CANCELLATION_POLICIES).default('moderate'),
}

export const createPropertySchema = z.object(baseShape)

export const updatePropertySchema = z.object({
  ...baseShape,
  removeImages: jsonArray(z.string(), MAX_IMAGES).default([]), // publicIds of images to delete
})

export const activeSchema = z.object({ isActive: z.boolean() })

export const statusSchema = z
  .object({
    status: z.enum(['approved', 'rejected', 'pending']),
    rejectionReason: z.string().trim().max(300).optional(),
  })
  .refine((d) => d.status !== 'rejected' || d.rejectionReason, {
    message: 'Give a reason when rejecting a listing',
    path: ['rejectionReason'],
  })

/* ---------- Search: GET /properties?location=hyderabad&guests=4&... ---------- */

const optionalNumber = (schema) => z.preprocess(emptyToUndefined, schema.optional())

const optionalText = (max) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max).optional())

const optionalDate = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Dates must look like 2026-12-25')
    .refine((value) => !Number.isNaN(Date.parse(value)), 'Enter a real date')
    .optional()
)

// "Wi-Fi,Swimming Pool" or repeated ?amenities=... becomes an array
const toList = (value) => {
  if (Array.isArray(value)) return value
  if (typeof value === 'string' && value) return value.split(',').map((item) => item.trim())
  return undefined
}

export const listQuerySchema = z
  .object({
    location: optionalText(80),
    category: z.preprocess(emptyToUndefined, z.enum(CATEGORIES).optional()),
    period: z.preprocess(emptyToUndefined, z.enum(PRICING_PERIODS).optional()),
    minPrice: optionalNumber(z.coerce.number().min(0)),
    maxPrice: optionalNumber(z.coerce.number().min(0)),
    guests: optionalNumber(z.coerce.number().int().min(1).max(100)),
    bedrooms: optionalNumber(z.coerce.number().int().min(0).max(50)),
    rating: optionalNumber(z.coerce.number().min(0).max(5)),
    amenities: z.preprocess(toList, z.array(z.enum(AMENITIES)).max(AMENITIES.length).optional()),
    checkIn: optionalDate,
    checkOut: optionalDate,
    sort: z.preprocess(
      emptyToUndefined,
      z.enum(['newest', 'popular', 'price_asc', 'price_desc', 'rating']).default('newest')
    ),
    page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).default(1)),
    limit: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(24).default(12)),
  })
  .refine(
    (q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice,
    { message: 'Minimum price cannot be more than maximum price', path: ['minPrice'] }
  )
  .refine((q) => !q.checkIn || !q.checkOut || q.checkOut > q.checkIn, {
    message: 'Check-out must be after check-in',
    path: ['checkOut'],
  })