import { z } from 'zod'
import { BOOKING_STATUSES } from '../utils/constants.js'

// An empty box in the URL ("?role=") means "not set"
const blankToUndefined = (value) => (value === '' ? undefined : value)
const optional = (schema) => z.preprocess(blankToUndefined, schema.optional())

const paging = {
  page: z.preprocess(blankToUndefined, z.coerce.number().int().min(1).default(1)),
  limit: z.preprocess(blankToUndefined, z.coerce.number().int().min(1).max(50).default(10)),
}
const search = optional(z.string().trim().max(80))

export const userListSchema = z.object({
  role: optional(z.enum(['customer', 'owner'])),
  status: optional(z.enum(['active', 'suspended'])),
  q: search,
  ...paging,
})

export const propertyListSchema = z.object({
  status: optional(z.enum(['pending', 'approved', 'rejected'])),
  q: search,
  ...paging,
})

export const bookingListSchema = z.object({
  status: optional(z.enum(BOOKING_STATUSES)),
  q: search,
  ...paging,
})

export const reviewListSchema = z.object({ ...paging })

export const userStatusSchema = z.object({
  status: z.enum(['active', 'suspended']),
  reason: optional(z.string().trim().max(300)),
})