import { z } from 'zod'

export const createReviewSchema = z.object({
  bookingId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid booking'),
  rating: z.coerce.number().int('Choose a rating from 1 to 5').min(1, 'Choose a rating from 1 to 5').max(5, 'Choose a rating from 1 to 5'),
  comment: z.preprocess((value) => (value === '' ? undefined : value), z.string().trim().max(1000).optional()),
})