import {
  registerUser, verifyEmailOtp, resendVerificationOtp, loginUser,
  requestPasswordReset, resetPassword as resetPasswordService, updateProfile,
} from '../services/authService.js'
import { createSession, rotateSession, endSession } from '../services/sessionService.js'
import { notifyWelcome } from '../services/notificationEvents.js'
import { setAuthCookies, clearAuthCookies } from '../utils/tokens.js'
import AppError from '../utils/AppError.js'

export const register = async (req, res) => {
  const user = await registerUser(req.body)
  res.status(201).json({
    success: true,
    message: 'We sent a 6-digit code to your email',
    email: user.email,
  })
}

export const verifyEmail = async (req, res) => {
  const user = await verifyEmailOtp(req.body)
  const { accessToken, refreshToken } = await createSession(user, req)
  setAuthCookies(res, accessToken, refreshToken)
  notifyWelcome(user) // a welcome email. We do not wait for it.
  res.json({ success: true, message: 'Email verified', user })
}

export const resendOtp = async (req, res) => {
  await resendVerificationOtp(req.body.email)
  res.json({ success: true, message: 'If this account needs verification, a new code was sent' })
}

export const login = async (req, res) => {
  const user = await loginUser(req.body)
  const { accessToken, refreshToken } = await createSession(user, req)
  setAuthCookies(res, accessToken, refreshToken)
  res.json({ success: true, message: 'Login successful', user })
}

export const refresh = async (req, res) => {
  const oldToken = req.cookies.refreshToken
  if (!oldToken) throw new AppError('Please log in', 401, 'NO_REFRESH')

  try {
    const { user, accessToken, refreshToken } = await rotateSession(oldToken)
    setAuthCookies(res, accessToken, refreshToken)
    res.json({ success: true, user })
  } catch (error) {
    clearAuthCookies(res)
    throw error
  }
}

export const logout = async (req, res) => {
  const token = req.cookies.refreshToken
  if (token) await endSession(token)
  clearAuthCookies(res)
  res.json({ success: true, message: 'Logged out' })
}

export const getMe = (req, res) => {
  res.json({ success: true, user: req.user })
}

export const forgotPassword = async (req, res) => {
  await requestPasswordReset(req.body.email)
  res.json({ success: true, message: 'If an account exists for this email, we sent a reset code.' })
}

export const resetPassword = async (req, res) => {
  await resetPasswordService(req.body)
  clearAuthCookies(res) // this browser is logged out too, so the user logs in with the new password
  res.json({ success: true, message: 'Password changed. Please log in with your new password.' })
}

export const updateMyProfile = async (req, res) => {
  const user = await updateProfile(req.user, req.body)
  res.json({ success: true, message: 'Profile updated', user })
}