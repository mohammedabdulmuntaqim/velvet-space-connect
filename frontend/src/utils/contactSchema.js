import { z } from 'zod'
import { isValidPhone } from './phone'

const phoneMessage = 'Enter a valid phone number for the selected country'

// The "Confirm your details" form. The backend checks the same things again.
export const contactSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your name').max(60),
    phone: z.string().min(1, 'Enter your phone number').refine(isValidPhone, phoneMessage),
    whatsappSame: z.boolean(),
    whatsapp: z.string(),
    email: z.string().trim().email('Enter a valid email'),
    saveToProfile: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (!data.whatsappSame && !isValidPhone(data.whatsapp)) {
      ctx.addIssue({ code: 'custom', path: ['whatsapp'], message: phoneMessage })
    }
  })