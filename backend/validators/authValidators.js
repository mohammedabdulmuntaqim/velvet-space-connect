import { z } from 'zod'
import { parsePhoneNumberFromString } from 'libphonenumber-js'

// Accepts "+91 9566525222", "+919566525222" or "9566525222" (a number without + is treated as Indian).
// The number must be valid for its country. It is saved as "+919566525222" (no spaces),
// the format WhatsApp links need.
export const phoneSchema = z.string().trim().transform((raw, ctx) => {
  const parsed = parsePhoneNumberFromString(raw, 'IN')

  if (!parsed || !parsed.isValid()) {
    ctx.addIssue({
      code: 'custom',
      message: 'Enter a valid phone number, for example +91 9566525222',
    })
    return z.NEVER
  }
  return parsed.number
})

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
    email: z.string().trim().toLowerCase().email('Enter a valid email'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Password needs a letter')
      .regex(/[0-9]/, 'Password needs a number'),
    role: z.enum(['customer', 'owner']).default('customer'),
    phone: phoneSchema.optional(),
  })
  // Owners must be reachable by customers
  .refine((data) => data.role !== 'owner' || data.phone, {
    message: 'Phone number is required for owners',
    path: ['phone'],
  })

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export const verifyEmailSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  otp: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code'),
})

export const resendOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
})

// The new password follows the same rules as registration
export const resetPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  otp: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Za-z]/, 'Password needs a letter')
    .regex(/[0-9]/, 'Password needs a number'),
})

// Profile Settings: the email is the login, so it cannot be changed here
export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  phone: z.preprocess((value) => (value === '' ? undefined : value), phoneSchema.optional()),
})