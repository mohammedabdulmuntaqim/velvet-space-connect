import User from '../models/User.js'
import AppError from '../utils/AppError.js'
import { sendOtp, verifyOtp } from './otpService.js'
import { endAllSessions } from './sessionService.js'
import { notifyPasswordChanged } from './notificationEvents.js'

export async function registerUser({ name, email, password, role, phone }) {
  const existing = await User.findOne({ email })

  if (existing && existing.isEmailVerified) {
    throw new AppError('An account with this email already exists', 409, 'EMAIL_EXISTS')
  }

  let user
  if (existing) {
    // Unverified leftover: let the real owner of this email register again
    existing.set({ name, password, role, phone })
    user = await existing.save()
  } else {
    user = await User.create({ name, email, password, role, phone })
  }

  await sendOtp(user, 'verify_email')
  return user
}

export async function verifyEmailOtp({ email, otp }) {
  const user = await User.findOne({ email })
  if (!user) throw new AppError('Code expired or not found. Request a new one.', 400, 'OTP_EXPIRED')
  if (user.isEmailVerified) {
    throw new AppError('Email already verified. Please log in.', 400, 'ALREADY_VERIFIED')
  }

  await verifyOtp(user, 'verify_email', otp)

  user.isEmailVerified = true
  await user.save()
  return user
}

export async function resendVerificationOtp(email) {
  const user = await User.findOne({ email })
  // Do nothing if the user doesn't exist, so attackers can't discover which emails are registered
  if (user && !user.isEmailVerified) await sendOtp(user, 'verify_email')
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password')

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS')
  }
  if (user.status === 'suspended') {
    throw new AppError('Your account has been suspended', 403, 'SUSPENDED')
  }
  if (!user.isEmailVerified) {
    try {
      await sendOtp(user, 'verify_email')
    } catch (error) {
      if (error.code !== 'OTP_COOLDOWN') throw error // a recent code was already sent
    }
    throw new AppError('Please verify your email. We sent you a code.', 403, 'EMAIL_NOT_VERIFIED')
  }

  return user
}

/* ---------- Forgot password ---------- */

export async function requestPasswordReset(email) {
  const user = await User.findOne({ email })

  if (user && user.isEmailVerified && user.status === 'active' && !user.isDemo) {
    try {
      await sendOtp(user, 'reset_password')
    } catch (error) {
      if (error.code !== 'OTP_COOLDOWN') throw error // a recent code was already sent
    }
  }
  // The answer is the same in every case, so nobody can discover which emails have accounts
}

export async function resetPassword({ email, otp, password }) {
  const user = await User.findOne({ email })
  if (!user) throw new AppError('Code expired or not found. Request a new one.', 400, 'OTP_EXPIRED')
  if (user.isDemo) throw new AppError('This is a demo account. Its password cannot be changed.', 403, 'DEMO_ACCOUNT')
  await verifyOtp(user, 'reset_password', otp)

  user.password = password // hashed by the model before saving
  await user.save()

  await endAllSessions(user._id) // log the account out everywhere
  notifyPasswordChanged(user) // a security email. We do not wait for it.
}

/* ---------- Profile Settings ---------- */

export async function updateProfile(user, { name, phone }) {
  if (user.isDemo) throw new AppError('Demo accounts cannot change their profile.', 403, 'DEMO_ACCOUNT')
  if (user.role === 'owner' && !phone && !user.phone) {
    throw new AppError('Phone number is required for owners', 400)
  }

  const changes = { name }
  if (phone) changes.phone = phone // a missing phone keeps the old one

  return User.findByIdAndUpdate(user._id, changes, { returnDocument: 'after', runValidators: true })
}