import { Router } from 'express'
import {
  register, verifyEmail, resendOtp, login, refresh, logout, getMe,
  forgotPassword, resetPassword, updateMyProfile,
} from '../controllers/authController.js'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { loginLimiter, otpLimiter } from '../middleware/rateLimiters.js'
import {
  registerSchema, loginSchema, verifyEmailSchema, resendOtpSchema,
  resetPasswordSchema, profileSchema,
} from '../validators/authValidators.js'

const router = Router()

router.post('/register', otpLimiter, validate(registerSchema), register)
router.post('/verify-email', otpLimiter, validate(verifyEmailSchema), verifyEmail)
router.post('/resend-otp', otpLimiter, validate(resendOtpSchema), resendOtp)
router.post('/login', loginLimiter, validate(loginSchema), login)
router.post('/refresh', refresh)
router.post('/logout', logout)

// Forgot password: the first step needs only an email, so it shares the "email" check
router.post('/forgot-password', otpLimiter, validate(resendOtpSchema), forgotPassword)
router.post('/reset-password', otpLimiter, validate(resetPasswordSchema), resetPassword)

router.get('/me', protect, getMe)
router.patch('/profile', protect, validate(profileSchema), updateMyProfile)

export default router