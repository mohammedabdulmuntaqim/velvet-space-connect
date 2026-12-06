import { z } from 'zod'
import { CATEGORIES, AMENITIES } from '../utils/constants.js'

export const assistantSchema = z.object({
  message: z.string().trim().min(1, 'Say or type something').max(500, 'Please keep it under 500 characters'),
  propertyId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid property').optional(),
})

export const searchSchema = z.object({
  query: z.string().trim().min(2, 'Tell me what you are looking for').max(500, 'Please keep it under 500 characters'),
})

export const descriptionSchema = z.object({
  details: z.string().trim().min(10, 'Tell us a little more about the property').max(600),
  category: z.enum(CATEGORIES).optional(),
  city: z.string().trim().max(60).optional(),
  state: z.string().trim().max(60).optional(),
  amenities: z.array(z.enum(AMENITIES)).max(20).optional(),
  bedrooms: z.coerce.number().int().min(0).max(50).optional(),
  bathrooms: z.coerce.number().int().min(0).max(50).optional(),
  maxGuests: z.coerce.number().int().min(1).max(100).optional(),
})