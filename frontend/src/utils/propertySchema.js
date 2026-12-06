import { z } from 'zod'
import { isGoogleMapsLink } from './mapsLink'

export const propertySchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(100),
  category: z.string().min(1, 'Choose a category'),
  description: z.string().trim().min(30, 'Description must be at least 30 characters').max(3000),
  address: z.string().trim().min(5, 'Enter the address').max(200),
  city: z.string().trim().min(2, 'Select or type the city'),
  state: z.string().trim().min(2, 'Select the state'),
  country: z.string().trim().min(2, 'Select the country'),
  mapsLink: z
    .string()
    .trim()
    .min(1, 'Paste your Google Maps link')
    .max(300, 'The link is too long')
    .refine((value) => isGoogleMapsLink(value), 'Paste a Google Maps link, for example https://maps.app.goo.gl/...'),
  price: z.coerce.number().positive('Enter a valid price'),
  pricingPeriod: z.string().min(1),

  // These boxes start empty. They arrive as text, so we check the text first.
  maxGuests: z
    .string()
    .trim()
    .min(1, 'Enter the maximum guests')
    .pipe(z.coerce.number().int('Whole numbers only').min(1, 'At least 1 guest')),
  // An empty bedrooms or bathrooms box means 0 (for example a shop)
  bedrooms: z.string().trim().pipe(z.coerce.number().int('Whole numbers only').min(0, 'Cannot be negative')),
  bathrooms: z.string().trim().pipe(z.coerce.number().int('Whole numbers only').min(0, 'Cannot be negative')),

  cancellationPolicy: z.string().min(1),
})