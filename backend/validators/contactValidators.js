import { z } from 'zod'

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(60),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  subject: z.string().trim().max(100).optional(),
  message: z
    .string()
    .trim()
    .min(10, 'Please write a little more')
    .max(1500, 'Please keep it under 1500 characters'),
  website: z.string().max(200).optional(), // a hidden box: people never fill it in, bots do
})