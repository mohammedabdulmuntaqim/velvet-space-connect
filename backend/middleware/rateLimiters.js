import rateLimit from 'express-rate-limit'

const make = (limit) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    message: { success: false, message: 'Too many attempts. Try again later.', code: 'RATE_LIMIT' },
  })

export const loginLimiter = make(20)
export const otpLimiter = make(20)
export const quoteLimiter = make(150) // the price updates as a visitor picks dates
export const aiLimiter = make(60) // AI calls are limited, to protect the free quota
export const contactLimiter = make(5) // 5 messages per 15 minutes per visitor
export const apiLimiter = make(600) // a safety net over the whole API