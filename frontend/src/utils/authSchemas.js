import { z } from 'zod'
import { isValidPhone } from './phone'

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    email: z.string().trim().email('Enter a valid email'),
    phone: z.string(), // only owners must fill it in (see below)
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Password needs a letter')
      .regex(/[0-9]/, 'Password needs a number'),
    confirmPassword: z.string(),
    role: z.enum(['customer', 'owner']),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({ code: 'custom', message: 'Passwords do not match', path: ['confirmPassword'] })
    }
    if (data.role === 'owner') {
      if (!data.phone) {
        ctx.addIssue({ code: 'custom', message: 'Phone number is required for owners', path: ['phone'] })
      } else if (!isValidPhone(data.phone)) {
        ctx.addIssue({
          code: 'custom',
          message: 'Enter a valid phone number for the selected country',
          path: ['phone'],
        })
      }
    }
  })

export const otpSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code'),
})
export const forgotSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
})

export const resetSchema = z
  .object({
    otp: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Password needs a letter')
      .regex(/[0-9]/, 'Password needs a number'),
    confirmPassword: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({ code: 'custom', message: 'Passwords do not match', path: ['confirmPassword'] })
    }
  })

export const profileSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
    phone: z.string(), // required only for owners, which the page checks
  })
  .superRefine((data, ctx) => {
    if (data.phone && !isValidPhone(data.phone)) {
      ctx.addIssue({
        code: 'custom',
        path: ['phone'],
        message: 'Enter a valid phone number for the selected country',
      })
    }
  })